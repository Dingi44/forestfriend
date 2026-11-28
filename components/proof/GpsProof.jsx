import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import * as Location from 'expo-location';
import { ProgressRing, BigButton, Notice } from './ProofUI';

const MAX_HUMAN_SPEED = 9; // m/s ≈ 32 km/h. Faster than that is a car, bus or train.
const MAX_ACCURACY = 35; // meters. Ignore fuzzy GPS fixes.

const haversine = (a, b) => {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
};

export default function GpsProof({ quest, onVerified }) {
  const [running, setRunning] = useState(false);
  const [meters, setMeters] = useState(0);
  const [warning, setWarning] = useState(null);
  const [error, setError] = useState(null);
  const sub = useRef(null);
  const last = useRef(null);
  const total = useRef(0);
  const startedAt = useRef(0);

  useEffect(() => () => sub.current?.remove(), []);

  const start = async () => {
    setError(null);
    setWarning(null);
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setError('Location permission is needed to track your trip.');
      return;
    }
    total.current = 0;
    last.current = null;
    setMeters(0);
    startedAt.current = Date.now();
    setRunning(true);
    sub.current = await Location.watchPositionAsync(
      { accuracy: Location.Accuracy.BestForNavigation, distanceInterval: 5, timeInterval: 2000 },
      (loc) => {
        const { latitude, longitude, accuracy } = loc.coords;
        if (accuracy != null && accuracy > MAX_ACCURACY) return;
        const point = { latitude, longitude, t: loc.timestamp };
        if (last.current) {
          const d = haversine(last.current, point);
          const secs = Math.max(1, (point.t - last.current.t) / 1000);
          const speed = d / secs;
          if (speed > MAX_HUMAN_SPEED) {
            setWarning('That stretch was at car speed, so it doesn\'t count.');
          } else {
            total.current += d;
            setMeters(Math.round(total.current));
            if (total.current >= quest.target) {
              sub.current?.remove();
              setRunning(false);
              const mins = Math.round((Date.now() - startedAt.current) / 60000);
              onVerified({ detail: `${(total.current / 1000).toFixed(2)} km tracked in ${mins} min` });
            }
          }
        }
        last.current = point;
      }
    );
  };

  const stop = () => {
    sub.current?.remove();
    setRunning(false);
  };

  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      <ProgressRing value={meters} target={quest.target} unit="meters" />
      {running ? (
        <>
          <Notice>Tracking. Keep the app open while you move.</Notice>
          <BigButton title="Pause" onPress={stop} color="rgba(255,255,255,0.15)" textColor="#fff" />
        </>
      ) : (
        <BigButton title={meters > 0 ? 'Restart trip' : 'Start trip'} onPress={start} />
      )}
      {warning && <Notice tone="warn">{warning}</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
    </View>
  );
}
