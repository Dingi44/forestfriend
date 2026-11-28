import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { T } from '@/constants/Theme';

// Big circular progress readout used by the sensor-based proofs
export function ProgressRing({ value, target, unit, color = T.lime }) {
  const pct = Math.min(1, target ? value / target : 0);
  return (
    <View style={styles.ringWrap}>
      <View style={styles.ring}>
        <Text style={[styles.ringValue, { color }]}>{value}</Text>
        <Text style={styles.ringUnit}>/ {target} {unit}</Text>
      </View>
      <View style={styles.bar}>
        <View style={[styles.barFill, { width: `${pct * 100}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export function BigButton({ title, onPress, color = T.lime, textColor = '#0E1A12', disabled, loading, style }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.btn, { backgroundColor: color, opacity: disabled ? 0.4 : 1 }, style]}
    >
      {loading ? <ActivityIndicator color={textColor} /> : <Text style={[styles.btnText, { color: textColor }]}>{title}</Text>}
    </TouchableOpacity>
  );
}

export function Notice({ children, tone = 'info' }) {
  const color = tone === 'warn' ? T.gold : tone === 'error' ? T.red : T.textDim;
  return <Text style={[styles.notice, { color }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  ringWrap: { alignItems: 'center', marginVertical: 20, width: '100%' },
  ring: {
    width: 200, height: 200, borderRadius: 100, borderWidth: 10, borderColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center', justifyContent: 'center',
  },
  ringValue: { fontSize: 56, fontWeight: '900' },
  ringUnit: { color: T.textDim, fontSize: 16, fontWeight: '600' },
  bar: { width: '100%', height: 12, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.12)', marginTop: 20, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 6 },
  btn: { paddingVertical: 16, borderRadius: 16, alignItems: 'center', width: '100%', marginTop: 12 },
  btnText: { fontSize: 18, fontWeight: '800' },
  notice: { fontSize: 14, textAlign: 'center', marginTop: 10, lineHeight: 20 },
});
