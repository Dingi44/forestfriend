import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ImageBackground, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Ionicons, FontAwesome5 } from '@expo/vector-icons';
import IconLabel from '@/components/IconLabel';
import TreeArt from '@/components/TreeArt';
import { useRouter } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import { LinearGradient } from 'expo-linear-gradient';
import { EXPLORE_ITEMS } from '@/constants/ExploreItems'; // Import tree data
import { useGame } from '@/context/GameContext';
import { QUESTS } from '@/constants/Quests';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function HomeScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const { stage, stageIndex, treeStyle, xp, streak, leaves, nextStage, stageProgress, isQuestDoneToday } = useGame();
    const questsLeft = QUESTS.filter((q) => !isQuestDoneToday(q.id)).length;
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
                <View style={[styles.header, { marginTop: insets.top + 12 }]}>
                    <Text style={styles.title}>Welcome back</Text>
                    <Text style={styles.subtitle}>Real actions grow real progress.</Text>
                </View>

                <ScrollView contentContainerStyle={styles.content}>
                    {/* My tree status */}
                    <TouchableOpacity style={styles.statusCard} onPress={() => router.push('/profile')}>
                        <TreeArt styleId={treeStyle} stageIndex={stageIndex} size={48} style={styles.statusIcon} />
                        <View style={{ flex: 1 }}>
                            <Text style={styles.statusTitle}>{stage.name} · {xp} XP</Text>
                            <View style={styles.statusBar}><View style={[styles.statusFill, { width: `${stageProgress * 100}%` }]} /></View>
                            <Text style={styles.statusSub}>{nextStage ? `${nextStage.xp - xp} XP to ${nextStage.name}` : 'Max level reached'}</Text>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <IconLabel icon="flame" color="#FFD166" textStyle={styles.statusChip}>{streak}</IconLabel>
                            <IconLabel icon="leaf" color="#B6FF5C" textStyle={styles.statusChip}>{leaves}</IconLabel>
                        </View>
                    </TouchableOpacity>


                    {/* Interactive Map with Tree Markers */}
                    <View style={styles.mapContainer}>
                        <Text style={styles.sectionTitle}>Global Tree Map</Text>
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
                                    <Text style={styles.noMarkersText}>No trees found.</Text>
                                )}
                            </MapView>
                        )}
                    </View>

                    {/* Challenges Section */}
                    <View style={styles.challengeSection}>
                        <Text style={styles.sectionTitle}>Today's Quests</Text>
                        <TouchableOpacity style={styles.challengeCard} onPress={() => router.push('/quests')}>
                            <Text style={styles.challengeText}>
                                {questsLeft > 0 ? `${questsLeft} quests left today` : 'All quests done for today'}
                            </Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.challengeCard, { marginTop: 8, backgroundColor: 'rgba(169,116,255,0.35)' }]} onPress={() => router.push('/eco-quiz')}>
                            <Text style={styles.challengeText}>Weekly Quiz League: climb the leaderboard</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Community Feed */}
                    <View style={styles.feedSection}>
                        <Text style={styles.sectionTitle}>Recent Activity</Text>
                        <View style={styles.feedItem}>
                            <FontAwesome5 name="tree" size={20} color="green" />
                            <Text style={styles.feedText}> Maria hit a 7-day streak in the UK</Text>
                        </View>
                        <View style={styles.feedItem}>
                            <FontAwesome5 name="tree" size={20} color="green" />
                            <Text style={styles.feedText}> Jun from Japan is #1 in the quiz league</Text>
                        </View>
                    </View>

                    {/* Quick Actions */}
                 {/* Quick Actions */}
<View style={styles.quickActions}>
    <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/quests')}>
        <Ionicons name="flash-outline" size={24} color="#fff" />
        <Text style={styles.actionText}>Quests</Text>
    </TouchableOpacity>

    <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/pro-garden')}>
        <Ionicons name="flower-outline" size={24} color="#fff" />
        <Text style={styles.actionText}>Greenhouse</Text>
    </TouchableOpacity>

    <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/nature-soundscapes')}>
  <Ionicons name="musical-notes-outline" size={24} color="#fff" />
  <Text style={styles.actionText}>Soundscapes</Text>
</TouchableOpacity>


    <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/carbon-footprint')}>
        <Ionicons name="leaf-outline" size={24} color="#fff" />
        <Text style={styles.actionText}>CO₂ Tracker</Text>
    </TouchableOpacity>

    {/* Eco Quiz Button */}
    <TouchableOpacity style={styles.actionButton} onPress={() => router.push('/eco-quiz')}>
        <Ionicons name="school-outline" size={24} color="#fff" />
        <Text style={styles.actionText}>Quiz League</Text>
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

    header: { alignItems: 'center', paddingHorizontal: 20 },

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

    quickActions: { flexWrap: 'wrap', flexDirection: 'row', justifyContent: 'center', gap: 10, width: '92%', marginBottom: 30 },

    actionButton: { alignItems: 'center', backgroundColor: 'rgba(255, 255, 255, 0.2)', padding: 12, borderRadius: 15, width: 104 },

    statusCard: { width: '90%', flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(14,26,18,0.75)', borderRadius: 20, padding: 14, marginBottom: 16, borderWidth: 1, borderColor: 'rgba(182,255,92,0.35)' },
    statusIcon: { marginRight: 12 },
    statusTitle: { color: '#fff', fontWeight: '900', fontSize: 17 },
    statusBar: { height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.15)', marginTop: 6, overflow: 'hidden' },
    statusFill: { height: '100%', backgroundColor: '#B6FF5C', borderRadius: 4 },
    statusSub: { color: '#B9CFC0', fontSize: 12, marginTop: 4 },
    statusChip: { color: '#fff', fontWeight: '800', fontSize: 14, marginVertical: 1 },

    actionText: { color: '#fff', fontSize: 14, marginTop: 5, fontWeight: 'bold' },
});
