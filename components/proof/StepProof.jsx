import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Pedometer } from 'expo-sensors';
import { ProgressRing, BigButton, Notice } from './ProofUI';

// Counts real steps live from the phone's pedometer while the session runs.
export default function StepProof({ quest, onVerified }) {
  const [available, setAvailable] = useState(null);
  const [running, setRunning] = useState(false);
  const [steps, setSteps] = useState(0);
  const [error, setError] = useState(null);
  const sub = useRef(null);

  useEffect(() => {
    Pedometer.isAvailableAsync().then(setAvailable).catch(() => setAvailable(false));
    return () => sub.current?.remove();
  }, []);

  useEffect(() => {
    if (steps >= quest.target && running) {
      sub.current?.remove();
      setRunning(false);
      onVerified({ detail: `${steps} steps counted live` });
    }
  }, [steps, running, quest.target, onVerified]);

  const start = async () => {
    setError(null);
    const perm = await Pedometer.requestPermissionsAsync();
    if (!perm.granted) {
      setError('We need motion/activity permission to count your steps.');
      return;
    }
    setSteps(0);
    sub.current = Pedometer.watchStepCount((r) => setSteps(r.steps));
    setRunning(true);
  };

  const stop = () => {
    sub.current?.remove();
    setRunning(false);
  };

  if (available === false) {
    return <Notice tone="error">Your phone doesn't have a step counter we can read. Try another quest.</Notice>;
  }

  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      <ProgressRing value={steps} target={quest.target} unit="steps" />
      {running ? (
        <>
          <Notice>Keep this screen open and start walking. Steps update live.</Notice>
          <BigButton title="Pause" onPress={stop} color="rgba(255,255,255,0.15)" textColor="#fff" />
        </>
      ) : (
        <BigButton title={steps > 0 ? 'Restart counting' : 'Start counting steps'} onPress={start} disabled={available === null} />
      )}
      {error && <Notice tone="error">{error}</Notice>}
    </View>
  );
}
