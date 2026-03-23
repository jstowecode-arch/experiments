import React, { useCallback, useEffect, useRef } from 'react';
import {
  AccessibilityActionEvent,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import RNHapticFeedback from 'react-native-haptic-feedback';

import { DialKitConfig, defaultConfig } from '../config/DialKitConfig';

const MIN_VALUE = 55;
const MAX_VALUE = 85;

interface DrumRollPickerProps {
  value: number;
  onChange: (value: number) => void;
  config?: Partial<DialKitConfig>;
}

const hapticOptions = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: false,
};

function triggerHaptic(type: 'light' | 'medium' | 'heavy') {
  try {
    if (type === 'light') {
      RNHapticFeedback.trigger('impactLight', hapticOptions);
    } else if (type === 'medium') {
      RNHapticFeedback.trigger('impactMedium', hapticOptions);
    } else {
      RNHapticFeedback.trigger('impactHeavy', hapticOptions);
    }
  } catch {
    // Haptics may not be available on all platforms
  }
}

export const DrumRollPicker: React.FC<DrumRollPickerProps> = ({
  value,
  onChange,
  config: configOverride,
}) => {
  const config: DialKitConfig = { ...defaultConfig, ...(configOverride ?? {}) };
  const {
    itemHeight,
    dialWidth,
    visibleItems,
    selectedFontSize,
    selectedFontFamily,
    selectedFontWeight,
    selectedColor,
    adjacentFontSize,
    adjacentFontFamily,
    adjacentColor,
    adjacentOpacity,
    adjacentScale,
    backgroundColor,
    showIndicator,
    indicatorColor,
    labelText,
    labelColor,
    labelFontSize,
    springConfig,
  } = config;

  const totalHeight = visibleItems * itemHeight;
  const centerIndex = Math.floor(visibleItems / 2);

  /**
   * Coordinate system:
   * - Items are ordered from MIN_VALUE (index 0, at top) to MAX_VALUE (last, at bottom).
   * - translateY = centerIndex * itemHeight - (v - MIN_VALUE) * itemHeight
   *   puts value v at the center slot.
   * - Dragging DOWN (positive delta) increases translateY → lower values come to center.
   * - Dragging UP (negative delta) decreases translateY → higher values come to center.
   */
  const valueToOffset = (v: number): number =>
    centerIndex * itemHeight - (v - MIN_VALUE) * itemHeight;

  const offsetToValue = (offset: number): number =>
    Math.round((centerIndex * itemHeight - offset) / itemHeight) + MIN_VALUE;

  const clamp = (v: number, lo: number, hi: number) =>
    Math.min(hi, Math.max(lo, v));

  // Boundary offsets (un-rubber-banded limits)
  const maxOffset = valueToOffset(MIN_VALUE); // most positive → at min value
  const minOffset = valueToOffset(MAX_VALUE); // most negative → at max value

  const translateY = useSharedValue(valueToOffset(value));
  const startOffsetY = useSharedValue(0);
  const lastFiredValue = useRef(value);

  // Sync when value prop changes externally
  useEffect(() => {
    translateY.value = withSpring(valueToOffset(value), springConfig);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // JS-thread callbacks (called via runOnJS from worklet)
  const fireChangeIfNeeded = useCallback(
    (newVal: number) => {
      const clamped = clamp(newVal, MIN_VALUE, MAX_VALUE);
      if (clamped !== lastFiredValue.current) {
        if (clamped === MIN_VALUE || clamped === MAX_VALUE) {
          triggerHaptic('heavy');
        } else {
          triggerHaptic('light');
        }
        lastFiredValue.current = clamped;
        onChange(clamped);
      }
    },
    [onChange]
  );

  const onSnapComplete = useCallback(
    (finalVal: number) => {
      triggerHaptic('medium');
      onChange(finalVal);
    },
    [onChange]
  );

  const applyRubberBand = (rawOffset: number): number => {
    'worklet';
    if (rawOffset > maxOffset) {
      const excess = rawOffset - maxOffset;
      return maxOffset + excess * 0.25;
    } else if (rawOffset < minOffset) {
      const excess = rawOffset - minOffset;
      return minOffset + excess * 0.25;
    }
    return rawOffset;
  };

  const panGesture = Gesture.Pan()
    .onBegin(() => {
      'worklet';
      startOffsetY.value = translateY.value;
    })
    .onUpdate((e) => {
      'worklet';
      const rawOffset = startOffsetY.value + e.translationY;
      translateY.value = applyRubberBand(rawOffset);

      const rawVal = Math.round(
        (centerIndex * itemHeight - rawOffset) / itemHeight
      ) + MIN_VALUE;
      const clampedVal = Math.min(MAX_VALUE, Math.max(MIN_VALUE, rawVal));
      runOnJS(fireChangeIfNeeded)(clampedVal);
    })
    .onEnd((e) => {
      'worklet';
      const velocityCarry = e.velocityY * 0.1;
      const predictedOffset = translateY.value + velocityCarry;

      let rawVal =
        Math.round((centerIndex * itemHeight - predictedOffset) / itemHeight) +
        MIN_VALUE;
      rawVal = Math.min(MAX_VALUE, Math.max(MIN_VALUE, rawVal));
      const snappedOffset = valueToOffset(rawVal);

      translateY.value = withSpring(snappedOffset, {
        damping: springConfig.damping,
        stiffness: springConfig.stiffness,
        mass: springConfig.mass,
      });

      runOnJS(onSnapComplete)(rawVal);
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  // Build list of all integer values in range
  const allValues: number[] = [];
  for (let i = MIN_VALUE; i <= MAX_VALUE; i++) {
    allValues.push(i);
  }

  // Accessibility
  const handleAccessibilityAction = useCallback(
    (event: AccessibilityActionEvent) => {
      const { actionName } = event.nativeEvent;
      if (actionName === 'increment') {
        const newVal = clamp(value + 1, MIN_VALUE, MAX_VALUE);
        triggerHaptic('light');
        onChange(newVal);
      } else if (actionName === 'decrement') {
        const newVal = clamp(value - 1, MIN_VALUE, MAX_VALUE);
        triggerHaptic('light');
        onChange(newVal);
      }
    },
    [value, onChange]
  );

  return (
    <View
      style={[
        styles.outerContainer,
        { width: dialWidth, backgroundColor },
      ]}
      accessible
      accessibilityRole="adjustable"
      accessibilityValue={{ text: String(value) }}
      accessibilityLabel={labelText}
      accessibilityActions={[
        { name: 'increment', label: 'Increment' },
        { name: 'decrement', label: 'Decrement' },
      ]}
      onAccessibilityAction={handleAccessibilityAction}
    >
      {/* Gesture + clip container */}
      <GestureDetector gesture={panGesture}>
        <View style={[styles.clipContainer, { height: totalHeight, width: dialWidth }]}>
          <Animated.View style={animatedStyle}>
            {allValues.map((v) => {
              const isCenter = v === value;
              const fontSize = isCenter ? selectedFontSize : adjacentFontSize;
              const fontFamily = isCenter ? selectedFontFamily : adjacentFontFamily;
              const fontWeight = isCenter ? selectedFontWeight : '400';
              const color = isCenter ? selectedColor : adjacentColor;
              const opacity = isCenter ? 1 : adjacentOpacity;
              const scale = isCenter ? 1 : adjacentScale;

              return (
                <View
                  key={v}
                  style={[styles.item, { height: itemHeight, width: dialWidth }]}
                >
                  <Text
                    style={{
                      fontSize,
                      fontFamily,
                      fontWeight: fontWeight as any,
                      color,
                      opacity,
                      transform: [{ scale }],
                      textAlign: 'center',
                    }}
                    allowFontScaling={false}
                  >
                    {v}
                  </Text>
                </View>
              );
            })}
          </Animated.View>

          {/* Separator lines flanking the center slot */}
          <View
            pointerEvents="none"
            style={[
              styles.separator,
              {
                top: centerIndex * itemHeight,
                width: dialWidth,
                borderColor: indicatorColor,
              },
            ]}
          />
          <View
            pointerEvents="none"
            style={[
              styles.separator,
              {
                top: (centerIndex + 1) * itemHeight,
                width: dialWidth,
                borderColor: indicatorColor,
              },
            ]}
          />
        </View>
      </GestureDetector>

      {/* Downward triangle indicator sits just above center slot */}
      {showIndicator && (
        <View
          pointerEvents="none"
          style={[
            styles.indicatorContainer,
            { top: centerIndex * itemHeight - 10 },
          ]}
        >
          <View
            style={[
              styles.triangleDown,
              { borderTopColor: indicatorColor },
            ]}
          />
        </View>
      )}

      {/* Label below picker */}
      <Text
        style={[
          styles.label,
          { color: labelColor, fontSize: labelFontSize },
        ]}
        allowFontScaling={false}
      >
        {labelText}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    alignItems: 'center',
    position: 'relative',
  },
  clipContainer: {
    overflow: 'hidden',
    position: 'relative',
  },
  item: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  separator: {
    position: 'absolute',
    borderTopWidth: StyleSheet.hairlineWidth,
    left: 0,
  },
  indicatorContainer: {
    position: 'absolute',
    width: '100%',
    alignItems: 'center',
    zIndex: 10,
  },
  triangleDown: {
    width: 0,
    height: 0,
    borderLeftWidth: 7,
    borderRightWidth: 7,
    borderTopWidth: 9,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
  label: {
    marginTop: 10,
    marginBottom: 14,
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
});
