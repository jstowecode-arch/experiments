import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { DialKitConfig } from './src/config/DialKitConfig';
import { DrumRollPicker } from './src/components/DrumRollPicker';
import { DrumRollSheet } from './src/components/DrumRollSheet';

type PresetName = 'Default' | 'Compact' | 'Editorial' | 'Bold';

const presets: Record<PresetName, Partial<DialKitConfig>> = {
  Default: {},
  Compact: {
    itemHeight: 60,
    selectedFontSize: 60,
    adjacentFontSize: 60,
  },
  Editorial: {
    selectedFontFamily: 'Georgia',
    adjacentFontFamily: 'Georgia',
    adjacentOpacity: 0.25,
  },
  Bold: {
    selectedFontSize: 96,
    adjacentFontSize: 96,
    selectedColor: '#000',
    adjacentScale: 0.6,
  },
};

const PRESET_NAMES: PresetName[] = ['Default', 'Compact', 'Editorial', 'Bold'];

export default function App() {
  const [value, setValue] = useState(70);
  const [activePreset, setActivePreset] = useState<PresetName>('Default');
  const [sheetVisible, setSheetVisible] = useState(false);

  const currentConfig: Partial<DialKitConfig> = presets[activePreset];

  return (
    <GestureHandlerRootView style={styles.gestureRoot}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar style="dark" />

        {/* Title */}
        <View style={styles.titleRow}>
          <Text style={styles.titleText}>Drum Roll Picker</Text>
        </View>

        {/* Current value display */}
        <View style={styles.valueDisplay}>
          <Text style={styles.valueLabel}>Selected Value</Text>
          <Text style={styles.valueNumber}>{value}</Text>
        </View>

        {/* Picker */}
        <View style={styles.pickerWrapper}>
          <DrumRollPicker
            value={value}
            onChange={setValue}
            config={currentConfig}
          />
        </View>

        {/* Preset chips */}
        <View style={styles.presetsRow}>
          {PRESET_NAMES.map((name) => (
            <TouchableOpacity
              key={name}
              style={[
                styles.chip,
                activePreset === name && styles.chipActive,
              ]}
              onPress={() => setActivePreset(name)}
              accessibilityRole="button"
              accessibilityLabel={`${name} preset`}
              accessibilityState={{ selected: activePreset === name }}
            >
              <Text
                style={[
                  styles.chipText,
                  activePreset === name && styles.chipTextActive,
                ]}
              >
                {name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Open sheet button */}
        <TouchableOpacity
          style={styles.openSheetButton}
          onPress={() => setSheetVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Open reading goal sheet"
        >
          <Text style={styles.openSheetText}>Open Modal Sheet</Text>
        </TouchableOpacity>

        {/* DrumRollSheet */}
        <DrumRollSheet
          visible={sheetVisible}
          initialValue={value}
          config={currentConfig}
          onConfirm={(v) => setValue(v)}
          onDismiss={() => setSheetVisible(false)}
        />
      </SafeAreaView>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  gestureRoot: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    backgroundColor: '#FAF8F4',
    alignItems: 'center',
  },
  titleRow: {
    marginTop: 24,
    marginBottom: 8,
    alignItems: 'center',
  },
  titleText: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1a1a1a',
    letterSpacing: 0.5,
  },
  valueDisplay: {
    alignItems: 'center',
    marginVertical: 12,
  },
  valueLabel: {
    fontSize: 12,
    color: '#999',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  valueNumber: {
    fontSize: 36,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  pickerWrapper: {
    marginVertical: 8,
    borderRadius: 20,
    overflow: 'hidden',
  },
  presetsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 20,
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  chip: {
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: '#ece9e4',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  chipActive: {
    backgroundColor: '#1a1a1a',
    borderColor: '#1a1a1a',
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
    letterSpacing: 0.3,
  },
  chipTextActive: {
    color: '#fff',
  },
  openSheetButton: {
    marginTop: 28,
    paddingHorizontal: 32,
    paddingVertical: 14,
    backgroundColor: '#1a1a1a',
    borderRadius: 30,
  },
  openSheetText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.4,
  },
});
