import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View, Image, ScrollView, ImageBackground, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons'; 
import MapView, { Marker } from 'react-native-maps';
import { useEffect, useState } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import treeSplashImg from "../assets/images/background.png";
import EXPLORE_IMAGES from '@/constants/ExploreImages';

export default function TreeDetailsScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();

    let tree = {};
    try {
        tree = JSON.parse(params.tree);
        console.log("Received tree data:", tree);
    } catch (error) {
        console.error("Error parsing tree data:", error);
    }

    const [location, setLocation] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (tree.location) {
            const fetchCoordinates = async () => {
                try {
                    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${tree.location}`);
                    const data = await response.json();
                    if (data.length > 0) {
                        setLocation({
                            latitude: parseFloat(data[0].lat),
                            longitude: parseFloat(data[0].lon),
                            latitudeDelta: 5.0,
                            longitudeDelta: 5.0
                        });
                    } else {
                        console.warn("Location not found for", tree.location);
                    }
                } catch (error) {
                    console.error("Error fetching location:", error);
                } finally {
                    setLoading(false);
                }
            };
            fetchCoordinates();
        }
    }, [tree.location]);

    return (
        <View style={styles.container}>
            <ImageBackground source={treeSplashImg} resizeMode="cover" style={styles.bgimage}>
                {/* Gradient Overlay */}
                <LinearGradient colors={['rgba(0,0,0,0.7)', 'transparent']} style={styles.overlay} />

                {/* Back Button */}
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <Ionicons name="arrow-back" size={30} color="white" />
                </TouchableOpacity>

                <ScrollView contentContainerStyle={styles.scrollContainer}>
                    <Text style={styles.title}>{tree.title}</Text>
                    
                    {/* Tree Image */}
                    <View style={styles.imageContainer}>
                        <Image source={EXPLORE_IMAGES[tree.id - 1]} style={styles.image} />
                    </View>

                    {/* Tree Info Card */}
                    <View style={styles.infoBox}>
                        <Text style={styles.infoText}>📍 Location: <Text style={styles.highlight}>{tree.location ?? "Unknown"}</Text></Text>
                        <Text style={styles.infoText}>🌱 Level: <Text style={styles.highlight}>{tree.level ?? "1"}</Text></Text>
                        <Text style={styles.infoText}>📅 Plant Date: <Text style={styles.highlight}>{tree.date ?? "Unknown"}</Text></Text>
                    </View>

                    {/* Map View */}
                    {loading ? (
                        <ActivityIndicator size="large" color="#6FCF8C" style={styles.loadingIndicator} />
                    ) : location ? (
                        <MapView 
                            style={styles.map}
                            initialRegion={location}
                        >
                            <Marker coordinate={location} title={tree.title} description={tree.location} />
                        </MapView>
                    ) : (
                        <Text style={styles.mapError}>🌍 Location unavailable</Text>
                    )}
                </ScrollView>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#2E4B2D' },

    bgimage: { flex: 1, width: '100%', height: '100%', resizeMode: 'cover', justifyContent: 'center' },

    overlay: {
        position: 'absolute',
        width: '100%',
        height: '100%',
    },

    scrollContainer: { alignItems: 'center', paddingVertical: 20, paddingHorizontal: 15 },

    title: { 
        fontSize: 36, 
        fontWeight: 'bold', 
        color: '#fff', 
        textAlign: 'center', 
        marginBottom: 10, 
        textShadowColor: 'rgba(0, 0, 0, 0.7)', 
        textShadowOffset: { width: 1, height: 1 }, 
        textShadowRadius: 5 
    },

    imageContainer: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        padding: 10,
        borderRadius: 15,
        marginBottom: 15,
    },

    image: { 
        width: 300, 
        height: 300, 
        borderRadius: 15 
    },

    infoBox: { 
        backgroundColor: 'rgba(255, 255, 255, 0.1)', 
        padding: 15, 
        borderRadius: 12, 
        width: '90%', 
        marginBottom: 15 
    },

    infoText: { 
        fontSize: 18, 
        color: '#fff', 
        textAlign: 'center', 
        marginVertical: 5 
    },

    highlight: {
        color: '#6FCF8C',
        fontWeight: 'bold',
    },

    map: { 
        width: '90%', 
        height: 250, 
        borderRadius: 15, 
        marginTop: 10, 
        overflow: 'hidden' 
    },

    mapError: { 
        fontSize: 16, 
        color: 'red', 
        textAlign: 'center', 
        marginTop: 10 
    },

    loadingIndicator: { 
        marginTop: 20 
    },

    // Back Button Styling
    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        padding: 10,
        borderRadius: 50,
        zIndex: 10,
    },
});

