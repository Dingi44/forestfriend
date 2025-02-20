import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ImageBackground, ScrollView, TouchableOpacity, ActivityIndicator, TextInput } from 'react-native';
import { useRouter } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export default function MyTreesScreen() {
    const router = useRouter();
    const [tree, setTree] = useState(null);
    const [loading, setLoading] = useState(true);
    const [journalEntry, setJournalEntry] = useState('');
    const [exerciseGoals, setExerciseGoals] = useState({
        steps: 0,
        pushups: 0,
        crunches: 0
    });

    useEffect(() => {
        const fetchTreeLocation = async () => {
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=Buzău, Romania`);
                const data = await response.json();
                if (data.length > 0) {
                    setTree({
                        id: 1,
                        title: "Ianis' Tree",
                        location: "Buzău, Romania",
                        level: "3",
                        latitude: parseFloat(data[0].lat),
                        longitude: parseFloat(data[0].lon),
                    });
                }
            } catch (error) {
                console.error("Error fetching location:", error);
            }
            setLoading(false);
        };

        fetchTreeLocation();
    }, []);

    const updateExerciseProgress = (exercise, amount) => {
        setExerciseGoals(prev => ({
            ...prev,
            [exercise]: Math.min(prev[exercise] + amount, exercise === "steps" ? 10000 : exercise === "pushups" ? 25 : 50)
        }));
    };

    return (
        <View style={styles.container}>
            <ImageBackground source={require('../../assets/images/background.png')} style={styles.bgimage}>
                <LinearGradient colors={['rgba(0,0,0,0.6)', 'transparent']} style={styles.overlay} />

                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>🌱 My Tree</Text>
                    <Text style={styles.subtitle}>Tracking Ianis' Tree & Fitness Goals</Text>
                </View>

                <ScrollView contentContainerStyle={styles.content}>

                    {/* Interactive Map */}
                    <View style={styles.mapContainer}>
                        <Text style={styles.sectionTitle}>🌍 Ianis' Tree Location</Text>
                        {loading ? (
                            <ActivityIndicator size="large" color="#6FCF8C" />
                        ) : (
                            <MapView
                                style={styles.map}
                                initialRegion={{
                                    latitude: tree.latitude,
                                    longitude: tree.longitude,
                                    latitudeDelta: 1.0,
                                    longitudeDelta: 1.0,
                                }}
                            >
                                <Marker
                                    coordinate={{ latitude: tree.latitude, longitude: tree.longitude }}
                                    title={tree.title}
                                    description={tree.location}
                                />
                            </MapView>
                        )}
                    </View>

                    {/* Tree Growth Tracking */}
                    <View style={styles.treeCard}>
                        <Text style={styles.sectionTitle}>🌳 Tree Growth</Text>
                        <Text style={styles.treeInfo}>📍 {tree?.location}</Text>
                        <Text style={styles.treeInfo}>🌱 Level: {tree?.level}</Text>
                        <View style={styles.growthBar}>
                            <View style={[styles.growthFill, { width: `${parseInt(tree?.level) * 25}%` }]} />
                        </View>
                    </View>

                    {/* Tree Journal */}
                    <View style={styles.journalSection}>
    <Text style={styles.sectionTitle}>📖 Tree Journal</Text>
    <View style={styles.journalCard}>
        <Text style={styles.journalTitle}>Ianis' Tree</Text>
        <TextInput
            style={styles.journalInput}
            placeholder="Write about your tree..."
            placeholderTextColor="#aaa"
            value={journalEntry}
            onChangeText={setJournalEntry}
            multiline
            numberOfLines={4}
        />
    </View>
</View>


                    {/* Exercise Goals */}
                    <View style={styles.exerciseSection}>
                        <Text style={styles.sectionTitle}>💪 Exercise Goals</Text>

                        {/* Steps */}
                        <View style={styles.exerciseCard}>
                            <Text style={styles.exerciseText}>🏃‍♂️ 10,000 Steps</Text>
                            <View style={styles.progressBar}>
                                <View style={[styles.progressFill, { width: `${(exerciseGoals.steps / 10000) * 100}%` }]} />
                            </View>
                            <TouchableOpacity style={styles.updateButton} onPress={() => updateExerciseProgress("steps", 1000)}>
                                <Text style={styles.updateButtonText}>+1000 Steps</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Push-Ups */}
                        <View style={styles.exerciseCard}>
                            <Text style={styles.exerciseText}>💪 25 Push-Ups</Text>
                            <View style={styles.progressBar}>
                                <View style={[styles.progressFill, { width: `${(exerciseGoals.pushups / 25) * 100}%` }]} />
                            </View>
                            <TouchableOpacity style={styles.updateButton} onPress={() => updateExerciseProgress("pushups", 5)}>
                                <Text style={styles.updateButtonText}>+5 Push-Ups</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Ab Crunches */}
                        <View style={styles.exerciseCard}>
                            <Text style={styles.exerciseText}>🤸 50 Ab Crunches</Text>
                            <View style={styles.progressBar}>
                                <View style={[styles.progressFill, { width: `${(exerciseGoals.crunches / 50) * 100}%` }]} />
                            </View>
                            <TouchableOpacity style={styles.updateButton} onPress={() => updateExerciseProgress("crunches", 10)}>
                                <Text style={styles.updateButtonText}>+10 Crunches</Text>
                            </TouchableOpacity>
                        </View>
                    </View>

                </ScrollView>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#2E4B2D' },
    bgimage: { flex: 1, width: '100%', height: '100%', resizeMode: 'cover' },
    overlay: { position: 'absolute', width: '100%', height: '100%' },
    header: { alignItems: 'center', marginTop: 50, paddingHorizontal: 20 },
    title: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
    subtitle: { fontSize: 16, color: '#D4EDDA', textAlign: 'center', marginTop: 5 },
    content: { alignItems: 'center', paddingVertical: 20 },

    sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginVertical: 10 },

    mapContainer: { width: '90%', height: 250, borderRadius: 15, overflow: 'hidden', marginBottom: 20 },
    map: { width: '100%', height: '100%', borderRadius: 15 },

    treeCard: { width: '90%', padding: 10, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 12 },
    treeInfo: { color: '#D4EDDA', fontSize: 16 },

    growthBar: { width: '100%', height: 10, backgroundColor: '#ddd', borderRadius: 5, marginTop: 5 },
    growthFill: { height: '100%', backgroundColor: '#6FCF8C', borderRadius: 5 },

    exerciseSection: { width: '90%', marginBottom: 20 },
    exerciseCard: { backgroundColor: 'rgba(255,255,255,0.1)', padding: 10, borderRadius: 12, marginBottom: 10 },
    exerciseText: { fontSize: 18, fontWeight: 'bold', color: '#fff' },

    progressBar: { width: '100%', height: 10, backgroundColor: '#ddd', borderRadius: 5, marginTop: 5 },
    progressFill: { height: '100%', backgroundColor: '#6FCF8C', borderRadius: 5 },

    updateButton: { marginTop: 10, backgroundColor: '#6FCF8C', padding: 10, borderRadius: 8 },
    updateButtonText: { color: '#fff', fontWeight: 'bold' },

    journalSection: {
      width: '90%',
      marginBottom: 20,
  },
  
  journalCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',  // Fix background
      padding: 15,
      borderRadius: 12,
      shadowColor: "#000",
      shadowOffset: { width: 2, height: 2 },
      shadowOpacity: 0.2,
      shadowRadius: 5,
      alignItems: 'center',  // Center the text
      width: '100%',
  },
  
  journalTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#fff',
      marginBottom: 8,
      textAlign: 'center', // Center the title
  },
  
  journalInput: {
      width: '100%',  // Make input take full width
      height: 80,  // Proper height for multi-line input
      borderColor: '#6FCF8C',
      borderWidth: 1,
      borderRadius: 8,
      paddingHorizontal: 10,
      paddingVertical: 5,
      color: '#fff',
      backgroundColor: 'rgba(0, 0, 0, 0.3)', // Subtle dark background
      textAlignVertical: 'top',  // Align text at the top
  },
  
});
