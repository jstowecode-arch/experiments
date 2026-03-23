import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { DialKitConfig } from '../config/DialKitConfig';
import { DrumRollPicker } from './DrumRollPicker';

interface DrumRollSheetProps {
  visible: boolean;
  initialValue?: number;
  config?: Partial<DialKitConfig>;
  onConfirm: (value: number) => void;
  onDismiss: () => void;
}

export const DrumRollSheet: React.FC<DrumRollSheetProps> = ({
  visible,
  initialValue = 70,
  config,
  onConfirm,
  onDismiss,
}) => {
  const [localValue, setLocalValue] = useState(initialValue);

  const handleConfirm = () => {
    onConfirm(localValue);
    onDismiss();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onDismiss}
    >
      <GestureHandlerRootView style={styles.gestureRoot}>
        <View style={styles.overlay}>
          <View style={styles.sheet}>
            {/* Header */}
            <View style={styles.header}>
              <Text style={styles.title}>Reading goal</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={onDismiss}
                accessibilityLabel="Dismiss"
                accessibilityRole="button"
              >
                <Text style={styles.closeIcon}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Picker */}
            <View style={styles.pickerContainer}>
              <DrumRollPicker
                value={localValue}
                onChange={setLocalValue}
                config={config}
              />
            </View>

            {/* Confirm button */}
            <TouchableOpacity
              style={styles.confirmButton}
              onPress={handleConfirm}
              accessibilityLabel="Confirm selection"
              accessibilityRole="button"
            >
              <Text style={styles.checkmark}>✓</Text>
            </TouchableOpacity>
          </View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  gestureRoot: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 48,
    alignItems: 'center',
  },
  header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 20,
    paddingHorizontal: 20,
    marginBottom: 8,
    position: 'relative',
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: '#1a1a1a',
    letterSpacing: 0.3,
  },
  closeButton: {
    position: 'absolute',
    right: 20,
    top: 18,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    fontSize: 14,
    color: '#555',
    fontWeight: '600',
  },
  pickerContainer: {
    marginVertical: 8,
  },
  confirmButton: {
    marginTop: 24,
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#1a1a1a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    fontSize: 28,
    color: '#fff',
    fontWeight: '600',
  },
});
