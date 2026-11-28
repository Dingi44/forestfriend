import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Animated, Easing, StyleSheet, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const rand = (min, max) => min + Math.random() * (max - min);

// Starts the animation on mount and stops it on unmount
function useLoop(factory, deps) {
  useEffect(() => {
    const a = factory();
    a.start();
    return () => a.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/* ---------------- Rain ---------------- */
function Drop({ x, h, H, delay, duration, opacity }) {
  const y = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.sequence([
    Animated.delay(delay),
    Animated.loop(Animated.timing(y, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })),
  ]), []);
  return (
    <Animated.View
      style={{
        position: 'absolute', left: x, top: -h, width: 1.5, height: h, opacity,
        backgroundColor: '#BFD9FF', borderRadius: 1,
        transform: [{ translateY: y.interpolate({ inputRange: [0, 1], outputRange: [0, H + h] }) }, { rotate: '12deg' }],
      }}
    />
  );
}

function RainScene({ W, H }) {
  const drops = useMemo(() => Array.from({ length: 70 }, (_, i) => ({
    key: i, x: rand(-40, W), h: rand(14, 30), delay: rand(0, 1200), duration: rand(550, 1000), opacity: rand(0.25, 0.7),
  })), [W]);
  const flash = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.loop(Animated.sequence([
    Animated.delay(rand(5000, 9000)),
    Animated.timing(flash, { toValue: 0.6, duration: 60, useNativeDriver: true }),
    Animated.timing(flash, { toValue: 0, duration: 120, useNativeDriver: true }),
    Animated.timing(flash, { toValue: 0.35, duration: 60, useNativeDriver: true }),
    Animated.timing(flash, { toValue: 0, duration: 400, useNativeDriver: true }),
  ])), []);
  return (
    <>
      <LinearGradient colors={['#1B2433', '#2C3A4F', '#3E4E63']} style={StyleSheet.absoluteFill} />
      {drops.map(({ key, ...d }) => <Drop key={key} {...d} H={H} />)}
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: '#E8F0FF', opacity: flash }]} />
    </>
  );
}

/* ---------------- Forest ---------------- */
function Firefly({ x, y, delay }) {
  const t = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.sequence([
    Animated.delay(delay),
    Animated.loop(Animated.sequence([
      Animated.timing(t, { toValue: 1, duration: rand(2500, 4000), easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(t, { toValue: 0, duration: rand(2500, 4000), easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])),
  ]), []);
  const dx = rand(-30, 30), dy = rand(-40, 10);
  return (
    <Animated.View
      style={{
        position: 'absolute', left: x, top: y, width: 6, height: 6, borderRadius: 3, backgroundColor: '#F6FF8A',
        shadowColor: '#F6FF8A', shadowOpacity: 1, shadowRadius: 8, elevation: 4,
        opacity: t.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.1, 1, 0.2] }),
        transform: [
          { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [0, dx] }) },
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, dy] }) },
        ],
      }}
    />
  );
}

function Leaf({ x, H, delay, duration, size, color }) {
  const t = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.sequence([
    Animated.delay(delay),
    Animated.loop(Animated.timing(t, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })),
  ]), []);
  return (
    <Animated.View
      style={{
        position: 'absolute', left: x, top: -40,
        transform: [
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, H + 80] }) },
          { translateX: t.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, 30, 0, -30, 0] }) },
          { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '540deg'] }) },
        ],
      }}
    ><MaterialCommunityIcons name="leaf" size={size} color={color} /></Animated.View>
  );
}

function Pine({ x, bottom, size, color, sway }) {
  return (
    <Animated.View style={{ position: 'absolute', left: x, bottom, alignItems: 'center', transform: [{ rotate: sway }] }}>
      {[0.6, 0.8, 1].map((s, i) => (
        <View key={i} style={{
          width: 0, height: 0, marginTop: -size * 0.35 * s,
          borderLeftWidth: size * 0.5 * s, borderRightWidth: size * 0.5 * s, borderBottomWidth: size * 0.7 * s,
          borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: color,
        }} />
      ))}
      <View style={{ width: size * 0.12, height: size * 0.25, backgroundColor: color }} />
    </Animated.View>
  );
}

function ForestScene({ W, H }) {
  const sway = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.loop(Animated.sequence([
    Animated.timing(sway, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    Animated.timing(sway, { toValue: -1, duration: 3000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
  ])), []);
  const swayDeg = sway.interpolate({ inputRange: [-1, 1], outputRange: ['-2deg', '2deg'] });
  const layers = useMemo(() => [
    { color: '#1F4A2E', size: 110, bottom: H * 0.28, n: 7 },
    { color: '#163823', size: 150, bottom: H * 0.15, n: 6 },
    { color: '#0C2415', size: 200, bottom: -20, n: 5 },
  ].map((l) => ({ ...l, trees: Array.from({ length: l.n }, (_, i) => ({ key: i, x: (i / l.n) * W + rand(-30, 10) - l.size / 3 })) })), [W, H]);
  const flies = useMemo(() => Array.from({ length: 22 }, (_, i) => ({ key: i, x: rand(0, W), y: rand(H * 0.3, H * 0.9), delay: rand(0, 3000) })), [W, H]);
  const leaves = useMemo(() => Array.from({ length: 9 }, (_, i) => ({
    key: i, x: rand(0, W - 30), delay: rand(0, 8000), duration: rand(7000, 12000), size: rand(16, 26), color: i % 3 ? '#7FCB7A' : '#D9822B',
  })), [W]);
  return (
    <>
      <LinearGradient colors={['#0B1F17', '#173B28', '#24533A']} style={StyleSheet.absoluteFill} />
      {layers.map((l, li) => l.trees.map((t) => <Pine key={`${li}-${t.key}`} x={t.x} bottom={l.bottom} size={l.size} color={l.color} sway={swayDeg} />))}
      {flies.map(({ key, ...f }) => <Firefly key={key} {...f} />)}
      {leaves.map(({ key, ...l }) => <Leaf key={key} {...l} H={H} />)}
    </>
  );
}

/* ---------------- Ocean ---------------- */
function Wave({ W, top, color, duration, amp, delay }) {
  const t = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.sequence([
    Animated.delay(delay),
    Animated.loop(Animated.sequence([
      Animated.timing(t, { toValue: 1, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(t, { toValue: 0, duration, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ])),
  ]), []);
  return (
    <Animated.View
      style={{
        position: 'absolute', left: -W * 0.5, top, width: W * 2, height: 2000, backgroundColor: color,
        borderTopLeftRadius: W, borderTopRightRadius: W,
        transform: [
          { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-amp * 3, amp * 3] }) },
          { translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, amp] }) },
        ],
      }}
    />
  );
}

function OceanScene({ W, H }) {
  const glow = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.loop(Animated.sequence([
    Animated.timing(glow, { toValue: 1, duration: 4000, useNativeDriver: true }),
    Animated.timing(glow, { toValue: 0, duration: 4000, useNativeDriver: true }),
  ])), []);
  return (
    <>
      <LinearGradient colors={['#0F2A4A', '#2B5F8C', '#F2A971']} locations={[0, 0.45, 0.62]} style={StyleSheet.absoluteFill} />
      <Animated.View style={{
        position: 'absolute', top: H * 0.42, left: W / 2 - 50, width: 100, height: 100, borderRadius: 50, backgroundColor: '#FFD9A0',
        opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1] }),
        transform: [{ scale: glow.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] }) }],
      }} />
      <Wave W={W} top={H * 0.52} color="#3A7CA8" duration={3200} amp={10} delay={0} />
      <Wave W={W} top={H * 0.6} color="#2A6590" duration={2800} amp={14} delay={400} />
      <Wave W={W} top={H * 0.7} color="#1D4E75" duration={2400} amp={18} delay={800} />
      <Wave W={W} top={H * 0.82} color="#123A5B" duration={2000} amp={22} delay={200} />
    </>
  );
}

/* ---------------- Birdsong ---------------- */
function Bird({ W, y, delay, duration, size }) {
  const t = useRef(new Animated.Value(0)).current;
  const flap = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.sequence([
    Animated.delay(delay),
    Animated.loop(Animated.timing(t, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })),
  ]), []);
  useLoop(() => Animated.loop(Animated.sequence([
    Animated.timing(flap, { toValue: 1, duration: 250, useNativeDriver: true }),
    Animated.timing(flap, { toValue: 0, duration: 250, useNativeDriver: true }),
  ])), []);
  return (
    <Animated.View
      style={{
        position: 'absolute', top: y, left: 0,
        transform: [
          { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-60, W + 60] }) },
          { translateY: t.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -20, 0, -15, 0] }) },
          { scaleY: flap.interpolate({ inputRange: [0, 1], outputRange: [1, 0.8] }) },
          { scaleX: -1 },
        ],
      }}
    ><MaterialCommunityIcons name="bird" size={size} color="#3D3A4B" /></Animated.View>
  );
}

function Cloud({ W, y, scale, duration, delay }) {
  const t = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.sequence([
    Animated.delay(delay),
    Animated.loop(Animated.timing(t, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })),
  ]), []);
  return (
    <Animated.View style={{
      position: 'absolute', top: y, left: 0, opacity: 0.85,
      transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-200, W + 50] }) }, { scale }],
    }}>
      <View style={{ width: 140, height: 40, borderRadius: 20, backgroundColor: '#FFF6EE', marginTop: 25 }} />
      <View style={{ position: 'absolute', left: 25, width: 60, height: 60, borderRadius: 30, backgroundColor: '#FFF6EE' }} />
      <View style={{ position: 'absolute', left: 65, top: 8, width: 50, height: 50, borderRadius: 25, backgroundColor: '#FFF6EE' }} />
    </Animated.View>
  );
}

function BirdsongScene({ W, H }) {
  const sun = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.loop(Animated.sequence([
    Animated.timing(sun, { toValue: 1, duration: 3000, useNativeDriver: true }),
    Animated.timing(sun, { toValue: 0, duration: 3000, useNativeDriver: true }),
  ])), []);
  const birds = useMemo(() => Array.from({ length: 6 }, (_, i) => ({
    key: i, y: rand(H * 0.12, H * 0.55), delay: rand(0, 9000), duration: rand(8000, 14000), size: rand(20, 34),
  })), [H]);
  return (
    <>
      <LinearGradient colors={['#7EC8F2', '#FFC9A8', '#FFE7B8']} style={StyleSheet.absoluteFill} />
      <Animated.View style={{
        position: 'absolute', top: H * 0.18, right: 30, width: 120, height: 120, borderRadius: 60, backgroundColor: '#FFE27A',
        opacity: sun.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.45] }),
        transform: [{ scale: sun.interpolate({ inputRange: [0, 1], outputRange: [1.4, 1.8] }) }],
      }} />
      <View style={{ position: 'absolute', top: H * 0.18, right: 30, width: 120, height: 120, borderRadius: 60, backgroundColor: '#FFD34D' }} />
      <Cloud W={W} y={H * 0.1} scale={1} duration={40000} delay={0} />
      <Cloud W={W} y={H * 0.32} scale={0.7} duration={55000} delay={12000} />
      <Cloud W={W} y={H * 0.5} scale={0.85} duration={48000} delay={25000} />
      {birds.map(({ key, ...b }) => <Bird key={key} {...b} W={W} />)}
      <View style={{ position: 'absolute', bottom: 0, width: W, height: H * 0.18, backgroundColor: '#7DBF6A', borderTopLeftRadius: W, borderTopRightRadius: W / 2 }} />
    </>
  );
}

/* ---------------- River ---------------- */
function Streak({ W, y, delay, duration, len }) {
  const t = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.sequence([
    Animated.delay(delay),
    Animated.loop(Animated.timing(t, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })),
  ]), []);
  return (
    <Animated.View style={{
      position: 'absolute', top: y, left: 0, width: len, height: 2, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.45)',
      transform: [{ translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-len, W + len] }) }],
    }} />
  );
}

function Floater({ W, y, delay, duration, icon, color }) {
  const t = useRef(new Animated.Value(0)).current;
  useLoop(() => Animated.sequence([
    Animated.delay(delay),
    Animated.loop(Animated.timing(t, { toValue: 1, duration, easing: Easing.linear, useNativeDriver: true })),
  ]), []);
  return (
    <Animated.View style={{
      position: 'absolute', top: y, left: 0,
      transform: [
        { translateX: t.interpolate({ inputRange: [0, 1], outputRange: [-40, W + 40] }) },
        { translateY: t.interpolate({ inputRange: [0, 0.33, 0.66, 1], outputRange: [0, 8, -6, 0] }) },
        { rotate: t.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) },
      ],
    }}><MaterialCommunityIcons name={icon} size={22} color={color} /></Animated.View>
  );
}

function RiverScene({ W, H }) {
  const top = H * 0.25, bottom = H * 0.8;
  const streaks = useMemo(() => Array.from({ length: 28 }, (_, i) => ({
    key: i, y: rand(top + 10, bottom - 10), delay: rand(0, 3000), duration: rand(1800, 3200), len: rand(30, 90),
  })), [W, H]);
  const floaters = useMemo(() => Array.from({ length: 5 }, (_, i) => ({
    key: i, y: rand(top + 20, bottom - 40), delay: rand(0, 7000), duration: rand(6000, 9000), ...[{ icon: 'leaf', color: '#D9822B' }, { icon: 'leaf', color: '#7FCB7A' }, { icon: 'flower', color: '#FF9AC1' }][i % 3],
  })), [W, H]);
  const stones = useMemo(() => Array.from({ length: 6 }, (_, i) => ({
    key: i, x: rand(10, W - 60), y: i % 2 ? rand(top - 30, top + 5) : rand(bottom - 10, bottom + 20), w: rand(30, 60),
  })), [W, H]);
  return (
    <>
      <LinearGradient colors={['#2F5D3A', '#3E7A4B']} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['#2D8C9E', '#1E6F86', '#2D8C9E']} style={{ position: 'absolute', top, height: bottom - top, width: W }} />
      {streaks.map(({ key, ...s }) => <Streak key={key} {...s} W={W} />)}
      {floaters.map(({ key, ...f }) => <Floater key={key} {...f} W={W} />)}
      {stones.map((s) => (
        <View key={s.key} style={{ position: 'absolute', left: s.x, top: s.y, width: s.w, height: s.w * 0.6, borderRadius: s.w, backgroundColor: '#8A8F87', borderBottomWidth: 4, borderBottomColor: '#5E635C' }} />
      ))}
    </>
  );
}

/* ---------------- Idle ---------------- */
function Mote({ W, H, delay }) {
  const t = useRef(new Animated.Value(0)).current;
  const x = useMemo(() => rand(0, W), [W]);
  useLoop(() => Animated.sequence([
    Animated.delay(delay),
    Animated.loop(Animated.timing(t, { toValue: 1, duration: rand(9000, 15000), easing: Easing.linear, useNativeDriver: true })),
  ]), []);
  return (
    <Animated.View style={{
      position: 'absolute', left: x, top: H, width: 4, height: 4, borderRadius: 2, backgroundColor: '#B6FF5C',
      opacity: t.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 0.6, 0.6, 0] }),
      transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [0, -H - 20] }) }],
    }} />
  );
}

function IdleScene({ W, H }) {
  const motes = useMemo(() => Array.from({ length: 18 }, (_, i) => ({ key: i, delay: rand(0, 8000) })), []);
  return (
    <>
      <LinearGradient colors={['#0E1A12', '#183324', '#0E1A12']} style={StyleSheet.absoluteFill} />
      {motes.map(({ key, ...m }) => <Mote key={key} {...m} W={W} H={H} />)}
    </>
  );
}

const SCENES = { rain: RainScene, forest: ForestScene, ocean: OceanScene, birdsong: BirdsongScene, river: RiverScene, idle: IdleScene };

// Cross-fades between scenes when `scene` changes
export default function SoundscapeScene({ scene = 'idle' }) {
  const { width: W, height: H } = useWindowDimensions();
  const [layers, setLayers] = useState([{ id: 0, scene, opacity: new Animated.Value(1) }]);
  const nextId = useRef(1);

  const lastScene = useRef(scene);

  useEffect(() => {
    if (lastScene.current === scene) return;
    lastScene.current = scene;
    const layer = { id: nextId.current++, scene, opacity: new Animated.Value(0) };
    setLayers((prev) => [...prev.slice(-1), layer]);
    const anim = Animated.timing(layer.opacity, { toValue: 1, duration: 900, useNativeDriver: true });
    anim.start(({ finished }) => {
      if (finished) setLayers((ls) => ls.filter((l) => l.id >= layer.id));
    });
    return () => anim.stop();
  }, [scene]);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {layers.map((l) => {
        const Scene = SCENES[l.scene] || IdleScene;
        return (
          <Animated.View key={l.id} style={[StyleSheet.absoluteFill, { opacity: l.opacity, overflow: 'hidden' }]}>
            <Scene W={W} H={H} />
          </Animated.View>
        );
      })}
    </View>
  );
}
