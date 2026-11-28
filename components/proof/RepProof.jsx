import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Accelerometer } from 'expo-sensors';
import * as Haptics from 'expo-haptics';
import { ProgressRing, BigButton, Notice } from './ProofUI';

// Detects reps from real body movement with the accelerometer.
// A rep = the total acceleration dips below LOW (going down / lift-off)
// and then spikes above HIGH (pushing back up / landing), with a minimum
// time between reps so shaking the phone fast doesn't count.
const LOW = 0.75; // in g
const HIGH = 1.3;

export default function RepProof({ quest, onVerified }) {
  const [available, setAvailable] = useState(null);
  const [running, setRunning] = useState(false);
  const [reps, setReps] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const sub = useRef(null);
  const phase = useRef('idle');
  const lastRep = useRef(0);
  const repsRef = useRef(0);
  const timer = useRef(null);

  useEffect(() => {
    Accelerometer.isAvailableAsync().then(setAvailable).catch(() => setAvailable(false));
    return () => {
      sub.current?.remove();
      clearInterval(timer.current);
    };
  }, []);

  const listen = () => {
    Accelerometer.setUpdateInterval(40);
    phase.current = 'idle';
    sub.current = Accelerometer.addListener(({ x, y, z }) => {
      const g = Math.sqrt(x * x + y * y + z * z);
      if (phase.current !== 'down' && g < LOW) {
        phase.current = 'down';
      } else if (phase.current === 'down' && g > HIGH) {
        phase.current = 'up';
        const now = Date.now();
        if (now - lastRep.current >= quest.minGapMs) {
          lastRep.current = now;
          repsRef.current += 1;
          setReps(repsRef.current);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
          if (repsRef.current >= quest.target) {
            sub.current?.remove();
            setRunning(false);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
            onVerified({ detail: `${repsRef.current} reps detected by motion sensor` });
          }
        }
      }
    });
  };

  const start = () => {
    repsRef.current = 0;
    setReps(0);
    setRunning(true);
    // Short countdown so you can get the phone into position first
    let n = 3;
    setCountdown(n);
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      n -= 1;
      setCountdown(n);
      if (n <= 0) {
        clearInterval(timer.current);
        listen();
      }
    }, 1000);
  };

  const stop = () => {
    sub.current?.remove();
    clearInterval(timer.current);
    setRunning(false);
    setCountdown(0);
  };

  if (available === false) {
    return <Notice tone="error">No motion sensor found on this device.</Notice>;
  }

  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      <ProgressRing value={countdown > 0 ? countdown : reps} target={quest.target} unit={countdown > 0 ? 'get ready…' : 'reps'} />
      {running ? (
        <>
          <Notice>{countdown > 0 ? 'Get in position…' : 'Go. Use full range of motion; each rep vibrates.'}</Notice>
          <BigButton title="Stop" onPress={stop} color="rgba(255,255,255,0.15)" textColor="#fff" />
        </>
      ) : (
        <BigButton title={reps > 0 ? 'Try again' : 'Start'} onPress={start} disabled={available === null} />
      )}
      <Notice>Tip: keep the phone tight against your chest (or in a snug pocket) so every rep registers.</Notice>
    </View>
  );
}
