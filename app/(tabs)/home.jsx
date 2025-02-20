import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ImageBackground, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import { LinearGradient } from 'expo-linear-gradient';
import { EXPLORE_ITEMS } from '@/constants/ExploreItems'; // Import tree data

export default function HomeScreen() {
    const router = useRouter();
    const [treeMarkers, setTreeMarkers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchTreeLocations = async () => {
            let markers = [];
            for (const tree of EXPLORE_ITEMS) {
                try {
                    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${tree.location}`);
                    const data = await response.json();

                    if (data.length > 0) {
                        markers.push({
                            id: tree.id,
                            title: tree.title,
                            location: tree.location,
                            latitude: parseFloat(data[0].lat),
                            longitude: parseFloat(data[0].lon),
                        });
                    }
                } catch (error) {
                    console.error(`Error fetching location for ${tree.location}:`, error);
                }
            }

            setTreeMarkers(markers);
            setLoading(false);
        };

        fetchTreeLocations();
    }, []);

    return (
        <View style={styles.container}>
            <ImageBackground source={require('../../assets/images/background.png')} style={styles.bgimage}>
                <LinearGradient colors={['rgba(0,0,0,0.6)', 'transparent']} style={styles.overlay} />

                {/* Header */}
                <View style={styles.header}>
                    <Text style={styles.title}>🌿 Welcome to ForestFriend!</Text>
                </View>

                <ScrollView contentContainerStyle={styles.content}>

                    {/* Interactive Map with Tree Markers */}
                    <View style={styles.mapContainer}>
                        <Text style={styles.sectionTitle}>🌍 Global Tree Map</Text>
                        {loading ? (
                            <ActivityIndicator size="large" color="#6FCF8C" />
                        ) : (
                            <MapView
                                style={styles.map}
                                initialRegion={{
                                    latitude: 20.0,
                                    longitude: 0.0,
                                    latitudeDelta: 50.0,
                                    longitudeDelta: 50.0,
                                }}
                            >
                                {treeMarkers.length > 0 ? (
                                    treeMarkers.map((tree) => (
                                        <Marker
                                            key={tree.id}
                                            coordinate={{ latitude: tree.latitude, longitude: tree.longitude }}
                                            title={tree.title}
                                            description={tree.location}
                                            onPress={() => router.push(`/tree-details?tree=${encodeURIComponent(JSON.stringify(tree))}`)}
                                        />
                                    ))
                                ) : (
                                    <Text style={styles.noMarkersText}>No trees found! 🌱</Text>
                                )}
                            </MapView>
                        )}
                    </View>

                    {/* Challenges Section */}
                    <View style={styles.challengeSection}>
                        <Text style={styles.sectionTitle}>🔥 Join a Challenge</Text>
                        <TouchableOpacity style={styles.challengeCard} onPress={() => router.push('/challenges')}>
                            <Text style={styles.challengeText}>🏆 Plant 10 trees this month!</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Community Feed */}
                    <View style={styles.feedSection}>
                        <Text style={styles.sectionTitle}>📢 Recent Tree Activity</Text>
                        <View style={styles.feedItem}>
                            <FontAwesome5 name="tree" size={20} color="green" />
                            <Text style={styles.feedText}> Maria planted a tree in the UK! 🎉</Text>
                        </View>
                        <View style={styles.feedItem}>
                            <FontAwesome5 name="tree" size={20} color="green" />
                            <Text style={styles.feedText}> Jun added a tree in Japan! 🌲🌲🌲</Text>
                        </View>
                    </View>

                    {/* Quick Actions */}
                 {/* Quick Actions */}
<View style={styles.quickActions}>
    <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/explore')}>
        <Ionicons name="globe-outline" size={24} color="#fff" />
        <Text style={styles.actionText}>Explore</Text>
    </TouchableOpacity>

    <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/nature-soundscapes')}>
  <Ionicons name="musical-notes-outline" size={24} color="#fff" />
  <Text style={styles.actionText}>Soundscapes</Text>
</TouchableOpacity>


    <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/carbon-footprint')}>
        <Ionicons name="leaf-outline" size={24} color="#fff" />
        <Text style={styles.actionText}>CO₂ Tracker</Text>
    </TouchableOpacity>

    {/* 🧠 Eco Quiz Button */}
    <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/eco-quiz')}>
        <Ionicons name="school-outline" size={24} color="#fff" />
        <Text style={styles.actionText}>Eco Quiz</Text>
    </TouchableOpacity>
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

    title: { fontSize: 32, fontWeight: 'bold', color: '#fff', textAlign: 'center' },

    subtitle: { fontSize: 16, color: '#D4EDDA', textAlign: 'center', marginTop: 5 },

    content: { alignItems: 'center', paddingVertical: 20 },

    sectionTitle: { fontSize: 20, fontWeight: 'bold', color: '#fff', marginVertical: 10 },

    mapContainer: { width: '90%', height: 250, borderRadius: 15, overflow: 'hidden', marginBottom: 20 },

    map: { width: '100%', height: '100%', borderRadius: 15 },

    noMarkersText: { color: '#fff', textAlign: 'center', marginTop: 20 },

    challengeSection: { width: '90%', marginBottom: 20 },

    challengeCard: { backgroundColor: 'rgba(255, 255, 255, 0.2)', padding: 15, borderRadius: 12, alignItems: 'center' },

    challengeText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },

    feedSection: { width: '90%', marginBottom: 20 },

    feedItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.1)', padding: 10, borderRadius: 12, marginVertical: 5 },

    feedText: { color: '#fff', fontSize: 16, marginLeft: 10 },

    quickActions: { flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'space-around', width: '100%', marginBottom: 30 },

    actionButton: { alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.2)', padding: 12, borderRadius: 15, width: 100 },

    actionText: { color: '#fff', fontSize: 14, marginTop: 5, fontWeight: 'bold' },
});
