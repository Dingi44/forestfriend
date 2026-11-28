import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Top padding for screen content so it starts below the back button and the Dynamic Island
export const useContentTop = () => useSafeAreaInsets().top + 60;

// Sits just below the status bar / notch / Dynamic Island
export default function BackButton({ onPress, icon = 'chevron-back' }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <TouchableOpacity
      style={[styles.button, { top: insets.top + 8 }]}
      onPress={onPress ?? (() => router.back())}
      hitSlop={10}
    >
      <Ionicons name={icon} size={26} color="#fff" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    position: 'absolute',
    left: 16,
    zIndex: 10,
    padding: 6,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 20,
  },
});
