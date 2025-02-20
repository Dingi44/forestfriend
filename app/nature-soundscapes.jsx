import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ImageBackground, Animated, Easing } from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

const SOUNDS = [
  { id: '1', name: '🌧️ Rain', file: require('../assets/sounds/rain.mp3') },
  { id: '2', name: '🌲 Forest', file: require('../assets/sounds/forest.mp3') },
  { id: '3', name: '🌊 Ocean Waves', file: require('../assets/sounds/ocean.mp3') },
  { id: '4', name: '🐦 Birdsong', file: require('../assets/sounds/birdsong.mp3') },
  { id: '5', name: '🏞️ River Stream', file: require('../assets/sounds/river.mp3') },
];

export default function NatureSoundscapes() {
  const [currentSound, setCurrentSound] = useState(null);
  const [playingId, setPlayingId] = useState(null);
  const router = useRouter();

  const playSound = async (soundObj) => {
    if (currentSound) {
      await currentSound.unloadAsync();
      setCurrentSound(null);
      setPlayingId(null);
    }

    if (soundObj.id !== playingId) {
      const { sound } = await Audio.Sound.createAsync(soundObj.file);
      setCurrentSound(sound);
      setPlayingId(soundObj.id);
      await sound.playAsync();
    }
  };

  const renderSoundItem = ({ item }) => (
    <TouchableOpacity
      style={[styles.soundItem, playingId === item.id && styles.activeSound]}
      onPress={() => playSound(item)}
    >
      <Text style={styles.soundText}>{item.name}</Text>
      <Ionicons
        name={playingId === item.id ? 'pause' : 'play'}
        size={28}
        color="#fff"
      />
    </TouchableOpacity>
  );

  return (
    <ImageBackground
      source={require('../assets/images/background.png')}
      style={styles.bgimage}
    >
      <View style={styles.overlay} />

      {/* ✅ Back Button */}
      <TouchableOpacity style={styles.backButton} onPress={() => router.push('/home')}>
        <Ionicons name="arrow-back" size={24} color="#fff" />
        <Text style={styles.backButtonText}>Back to Home</Text>
      </TouchableOpacity>

      <View style={styles.container}>
        <Text style={styles.title}>🎵 Nature Soundscapes</Text>
        <Text style={styles.subtitle}>Relax, Focus, or Meditate 🌿</Text>

        <FlatList
          data={SOUNDS}
          renderItem={renderSoundItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
        />
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', paddingTop: 120, paddingHorizontal: 20 },
  bgimage: { flex: 1, width: '100%', height: '100%', resizeMode: 'cover' },
  overlay: { position: 'absolute', width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.6)' },

  title: { fontSize: 36, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 10, textShadowColor: 'rgba(0,0,0,0.5)', textShadowOffset: { width: 1, height: 1 }, textShadowRadius: 4 },
  subtitle: { fontSize: 18, color: '#D4EDDA', textAlign: 'center', marginBottom: 30 },

  list: { width: '100%' },

  soundItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 50,
    elevation: 4,
  },

  activeSound: {
    backgroundColor: '#6FCF8C',
    shadowColor: '#6FCF8C',
    shadowOpacity: 0.5,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },

  soundText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },

  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 8,
    zIndex: 10,
  },
  backButtonText: {
    color: '#fff',
    fontSize: 16,
    marginLeft: 5,
    fontWeight: 'bold',
  },
});
