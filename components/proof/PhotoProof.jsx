import React, { useState } from 'react';
import { View, Image, StyleSheet, Text } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import { File, Directory, Paths } from 'expo-file-system';
import { Ionicons } from '@expo/vector-icons';
import { BigButton, Notice } from './ProofUI';
import { T } from '@/constants/Theme';

// Copy the photo out of the temp cache so it survives on the proof wall
const persistPhoto = async (uri) => {
  try {
    const dir = new Directory(Paths.document, 'proofs');
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
    const src = new File(uri);
    const dest = new File(dir, `${Date.now()}.jpg`);
    await src.copy(dest);
    return dest.uri;
  } catch (e) {
    console.warn('Could not persist proof photo, using cache copy', e);
    return uri;
  }
};

// Proof = a photo taken live with the camera (no gallery uploads),
// stamped with the time and, if allowed, where it was taken.
export default function PhotoProof({ quest, onVerified }) {
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const snap = async () => {
    setError(null);
    const cam = await ImagePicker.requestCameraPermissionsAsync();
    if (!cam.granted) {
      setError('Camera permission is needed to snap your proof.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.5 });
    if (res.canceled || !res.assets?.length) return;
    setPhoto(res.assets[0].uri);
  };

  const submit = async () => {
    setBusy(true);
    let place = null;
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
        const [addr] = await Location.reverseGeocodeAsync(loc.coords);
        place = addr ? [addr.city || addr.subregion, addr.country].filter(Boolean).join(', ') : null;
      }
    } catch {
      // Location is a bonus stamp, not required
    }
    const photoUri = await persistPhoto(photo);
    setBusy(false);
    onVerified({ photoUri, detail: place ?? 'Live camera photo' });
  };

  return (
    <View style={{ width: '100%', alignItems: 'center' }}>
      {photo ? (
        <>
          <Image source={{ uri: photo }} style={styles.preview} />
          <BigButton title="Submit proof" onPress={submit} loading={busy} />
          <BigButton title="Retake" onPress={snap} color="rgba(255,255,255,0.15)" textColor="#fff" />
        </>
      ) : (
        <>
          <View style={styles.placeholder}>
            <Ionicons name="camera-outline" size={56} color={T.textDim} />
            <Text style={styles.hint}>{quest.photoHint}</Text>
          </View>
          <BigButton title="Open camera" onPress={snap} />
        </>
      )}
      <Notice>Camera only, no gallery uploads. Every proof is time-stamped and shows on your Proof Wall.</Notice>
      {error && <Notice tone="error">{error}</Notice>}
    </View>
  );
}

const styles = StyleSheet.create({
  preview: { width: '100%', aspectRatio: 3 / 4, borderRadius: 20, marginTop: 10 },
  placeholder: {
    width: '100%', aspectRatio: 4 / 3, borderRadius: 20, borderWidth: 2, borderStyle: 'dashed',
    borderColor: T.cardBorder, alignItems: 'center', justifyContent: 'center', marginTop: 10, padding: 20,
  },
  hint: { color: T.textDim, fontSize: 16, marginTop: 10, textAlign: 'center' },
});
