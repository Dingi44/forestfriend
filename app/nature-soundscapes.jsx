import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { createAudioPlayer } from 'expo-audio';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import SoundscapeScene from '@/components/SoundscapeScene';
import BackButton, { useContentTop } from '@/components/BackButton';

const SOUNDS = [
  { id: '1', scene: 'rain', icon: 'weather-pouring', name: 'Rain', vibe: 'Cozy storm, study mode', file: require('../assets/sounds/rain.mp3') },
  { id: '2', scene: 'forest', icon: 'pine-tree', name: 'Forest', vibe: 'Fireflies & falling leaves', file: require('../assets/sounds/forest.mp3') },
  { id: '3', scene: 'ocean', icon: 'waves', name: 'Ocean Waves', vibe: 'Sunset by the sea', file: require('../assets/sounds/ocean.mp3') },
  { id: '4', scene: 'birdsong', icon: 'bird', name: 'Birdsong', vibe: 'Golden morning energy', file: require('../assets/sounds/birdsong.mp3') },
  { id: '5', scene: 'river', icon: 'water', name: 'River Stream', vibe: 'Flow state unlocked', file: require('../assets/sounds/river.mp3') },
];

export default function NatureSoundscapes() {
  const contentTop = useContentTop();
  const [currentSound, setCurrentSound] = useState(null);
  const [playingId, setPlayingId] = useState(null);
  const playing = SOUNDS.find((s) => s.id === playingId);

  // Release the player when it's replaced or the screen closes
  useEffect(() => {
    return () => {
      currentSound?.remove();
    };
  }, [currentSound]);

  const playSound = (soundObj) => {
    if (currentSound) {
      currentSound.pause();
      setCurrentSound(null);
      setPlayingId(null);
    }

    if (soundObj.id !== playingId) {
      const player = createAudioPlayer(soundObj.file);
      player.loop = true;
      setCurrentSound(player);
      setPlayingId(soundObj.id);
      player.play();
    }
  };

  return (
    <View style={styles.root}>
      <SoundscapeScene scene={playing ? playing.scene : 'idle'} />
      <View style={styles.scrim} pointerEvents="none" />

      <BackButton />

      <ScrollView contentContainerStyle={[styles.container, { paddingTop: contentTop }]}>
        <Text style={styles.title}>Soundscapes</Text>
        <Text style={styles.subtitle}>
          {playing ? `Now playing: ${playing.name}` : 'Pick a sound to relax, focus or sleep.'}
        </Text>

        {SOUNDS.map((item) => {
          const active = playingId === item.id;
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.soundItem, active && styles.activeSound]}
              onPress={() => playSound(item)}
              activeOpacity={0.8}
            >
              <MaterialCommunityIcons name={item.icon} size={30} color="#fff" style={styles.soundIcon} />
              <View style={{ flex: 1 }}>
                <Text style={styles.soundText}>{item.name}</Text>
                <Text style={styles.vibe}>{item.vibe}</Text>
              </View>
              <View style={[styles.playBtn, active && { backgroundColor: '#fff' }]}>
                <Ionicons name={active ? 'pause' : 'play'} size={22} color={active ? '#0E1A12' : '#fff'} />
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0E1A12' },
  scrim: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.15)' },
  container: { paddingHorizontal: 20, paddingBottom: 40 },

  title: { fontSize: 38, fontWeight: '900', color: '#fff', textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 0, height: 2 }, textShadowRadius: 8 },
  subtitle: { fontSize: 16, color: '#F0FFF4', marginTop: 4, marginBottom: 26, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.6)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },

  soundItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 20,
    marginBottom: 12,
  },
  activeSound: {
    backgroundColor: 'rgba(255,255,255,0.22)',
    borderColor: 'rgba(255,255,255,0.6)',
  },
  soundIcon: { marginRight: 14 },
  soundText: { color: '#fff', fontSize: 19, fontWeight: '800' },
  vibe: { color: 'rgba(255,255,255,0.75)', fontSize: 13, marginTop: 2 },
  playBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' },
});
