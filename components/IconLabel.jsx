import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// An icon followed by text on one line, e.g. a streak or leaves counter
export default function IconLabel({ icon, color, size = 14, textStyle, style, children }) {
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 4 }, style]}>
      <Ionicons name={icon} size={size} color={color ?? StyleSheet.flatten(textStyle)?.color ?? '#fff'} />
      <Text style={textStyle}>{children}</Text>
    </View>
  );
}
