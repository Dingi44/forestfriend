import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ImageBackground, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Animated, Easing, Image } from 'react-native';
import { useRouter } from 'expo-router';
import MapView, { Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import IconLabel from '@/components/IconLabel';
import TreeArt from '@/components/TreeArt';
import { TREE_STYLES } from '@/constants/TreeStyles';
import { LinearGradient } from 'expo-linear-gradient';
import { useGame, TREE_STAGES } from '@/context/GameContext';
import { QUESTS, PROOF_LABELS } from '@/constants/Quests';
import { T } from '@/constants/Theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

function SwayingTree({ styleId, stageIndex }) {
    const sway = useRef(new Animated.Value(0)).current;
    const glow = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        const a = Animated.loop(Animated.sequence([
            Animated.timing(sway, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
            Animated.timing(sway, { toValue: -1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]));
        const g = Animated.loop(Animated.sequence([
            Animated.timing(glow, { toValue: 1, duration: 1800, useNativeDriver: true }),
            Animated.timing(glow, { toValue: 0, duration: 1800, useNativeDriver: true }),
        ]));
        a.start(); g.start();
        return () => { a.stop(); g.stop(); };
    }, [sway, glow]);
    const rotate = sway.interpolate({ inputRange: [-1, 1], outputRange: ['-4deg', '4deg'] });
    const scale = glow.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.15] });
    return (
        <View style={styles.treeStage}>
            <Animated.View style={[styles.treeGlow, { transform: [{ scale }], opacity: glow.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.5] }) }]} />
            <Animated.View style={{ transform: [{ rotate }] }}>
                <TreeArt styleId={styleId} stageIndex={stageIndex} size={130} />
            </Animated.View>
        </View>
    );
}

export default function MyTreeScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();
    const game = useGame();
    const { xp, leaves, streak, stage, stageIndex, nextStage, stageProgress, proofs, isPro, isQuestDoneToday, treeStyle, setTreeStyle } = game;
    const [treeLoc, setTreeLoc] = useState(null);
    const [loading, setLoading] = useState(true);
    const [journalEntry, setJournalEntry] = useState('');
    const doneToday = QUESTS.filter((q) => isQuestDoneToday(q.id)).length;

    useEffect(() => {
        const fetchTreeLocation = async () => {
            try {
                const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=Buzău, Romania`);
                const data = await response.json();
                if (data.length > 0) {
                    setTreeLoc({ location: 'Buzău, Romania', latitude: parseFloat(data[0].lat), longitude: parseFloat(data[0].lon) });
                }
            } catch (error) {
                console.error('Error fetching location:', error);
            }
            setLoading(false);
        };
        fetchTreeLocation();
    }, []);

    return (
        <View style={styles.container}>
            <ImageBackground source={require('../../assets/images/background.png')} style={styles.bgimage}>
                <LinearGradient colors={['rgba(14,26,18,0.75)', 'rgba(14,26,18,0.95)']} style={styles.overlay} />

                <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}>
                    <View style={styles.headerRow}>
                        <Text style={styles.title}>My Tree</Text>
                        <View style={{ flexDirection: 'row', gap: 8 }}>
                            <IconLabel icon="flame" color={T.gold} style={styles.chip} textStyle={styles.chipText}>{streak}</IconLabel>
                            <IconLabel icon="leaf" color={T.lime} style={styles.chip} textStyle={styles.chipText}>{leaves}</IconLabel>
                            {isPro && <View style={[styles.chip, { backgroundColor: T.purple }]}><Text style={styles.chipText}>PRO</Text></View>}
                        </View>
                    </View>

                    {/* Tree growth */}
                    <View style={styles.treeCard}>
                        <SwayingTree styleId={treeStyle} stageIndex={stageIndex} />
                        <Text style={styles.stageName}>{stage.name}</Text>
                        <Text style={styles.stageSub}>Stage {stageIndex + 1} of {TREE_STAGES.length} · {xp} XP</Text>
                        <View style={styles.growthBar}>
                            <View style={[styles.growthFill, { width: `${stageProgress * 100}%` }]} />
                        </View>
                        <Text style={styles.nextText}>
                            {nextStage ? `${nextStage.xp - xp} XP until ${nextStage.name}` : 'Max stage reached'}
                        </Text>
                        {xp === 0 && <Text style={styles.nextText}>Your tree only grows from real, verified actions. Start a quest below.</Text>}

                        <Text style={styles.styleLabel}>Tree style</Text>
                        <View style={styles.styleRow}>
                            {TREE_STYLES.map((s) => {
                                const active = s.id === treeStyle;
                                return (
                                    <TouchableOpacity key={s.id} onPress={() => setTreeStyle(s.id)} style={[styles.styleOption, active && styles.styleOptionActive]}>
                                        <TreeArt styleId={s.id} stageIndex={stageIndex} size={40} />
                                        <Text style={[styles.styleName, active && { color: T.lime }]} numberOfLines={1}>{s.name}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </View>

                    {/* Quests CTA */}
                    <TouchableOpacity style={styles.cta} onPress={() => router.push('/quests')}>
                        <LinearGradient colors={[T.lime, '#5EDC6A']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.ctaInner}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.ctaTitle}>Daily Quests</Text>
                                <Text style={styles.ctaSub}>{doneToday}/{QUESTS.length} done today · proof required</Text>
                            </View>
                            <Ionicons name="arrow-forward-circle" size={40} color="#0E1A12" />
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Pro greenhouse */}
                    <TouchableOpacity style={styles.cta} onPress={() => router.push('/pro-garden')}>
                        <LinearGradient colors={['#6B3FD8', '#A974FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.ctaInner}>
                            <View style={{ flex: 1 }}>
                                <Text style={[styles.ctaTitle, { color: '#fff' }]}>Exotic Greenhouse</Text>
                                <Text style={[styles.ctaSub, { color: '#EADFFF' }]}>
                                    {isPro ? `${game.garden.length} exotic plant${game.garden.length === 1 ? '' : 's'} growing` : 'PRO · grow rare plants from around the world'}
                                </Text>
                            </View>
                            <Ionicons name={isPro ? 'arrow-forward-circle' : 'lock-closed'} size={isPro ? 40 : 30} color="#fff" />
                        </LinearGradient>
                    </TouchableOpacity>

                    {/* Proof wall */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Proof Wall</Text>
                        {proofs.length === 0 ? (
                            <Text style={styles.empty}>Nothing yet. Every verified quest shows up here with its proof.</Text>
                        ) : (
                            proofs.slice(0, 12).map((p) => (
                                <View key={p.id} style={styles.proofRow}>
                                    {p.photoUri ? (
                                        <Image source={{ uri: p.photoUri }} style={styles.proofThumb} />
                                    ) : (
                                        <View style={[styles.proofThumb, styles.proofIcon]}>
                                            <Ionicons name={p.icon ?? 'checkmark'} size={24} color={T.lime} />
                                        </View>
                                    )}
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.proofTitle}>{p.title}</Text>
                                        <Text style={styles.proofDetail}>{p.detail}</Text>
                                        <Text style={styles.proofMeta}>
                                            {PROOF_LABELS[p.type]?.label} · {new Date(p.at).toLocaleDateString()} {new Date(p.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </Text>
                                    </View>
                                    <Text style={styles.proofXp}>+{p.xp}</Text>
                                </View>
                            ))
                        )}
                    </View>

                    {/* Map */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Where my tree lives</Text>
                        <View style={styles.mapContainer}>
                            {loading || !treeLoc ? (
                                <ActivityIndicator size="large" color={T.green} style={{ marginTop: 90 }} />
                            ) : (
                                <MapView
                                    style={styles.map}
                                    initialRegion={{ latitude: treeLoc.latitude, longitude: treeLoc.longitude, latitudeDelta: 1.0, longitudeDelta: 1.0 }}
                                >
                                    <Marker coordinate={{ latitude: treeLoc.latitude, longitude: treeLoc.longitude }} title="My tree" description={treeLoc.location} />
                                </MapView>
                            )}
                        </View>
                    </View>

                    {/* Journal */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Tree Journal</Text>
                        <TextInput
                            style={styles.journalInput}
                            placeholder="What did you do for the planet today?"
                            placeholderTextColor="#889"
                            value={journalEntry}
                            onChangeText={setJournalEntry}
                            multiline
                        />
                    </View>
                </ScrollView>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: T.bg },
    bgimage: { flex: 1, width: '100%', height: '100%' },
    overlay: { position: 'absolute', width: '100%', height: '100%' },
    content: { paddingHorizontal: 18, paddingBottom: 40 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
    title: { fontSize: 34, fontWeight: '900', color: T.text },
    chip: { backgroundColor: T.card, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14, borderWidth: 1, borderColor: T.cardBorder },
    chipText: { color: T.text, fontWeight: '800', fontSize: 14 },

    treeCard: { backgroundColor: T.card, borderRadius: 24, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: T.cardBorder },
    treeStage: { width: 170, height: 170, alignItems: 'center', justifyContent: 'center' },
    treeGlow: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: T.lime },
    stageName: { color: T.text, fontSize: 26, fontWeight: '900', marginTop: 4 },
    stageSub: { color: T.textDim, fontSize: 14, marginTop: 2 },
    growthBar: { width: '100%', height: 14, backgroundColor: 'rgba(255,255,255,0.12)', borderRadius: 7, marginTop: 14, overflow: 'hidden' },
    growthFill: { height: '100%', backgroundColor: T.lime, borderRadius: 7 },
    nextText: { color: T.textDim, fontSize: 14, marginTop: 8, textAlign: 'center' },
    styleLabel: { alignSelf: 'flex-start', color: T.text, fontWeight: '800', fontSize: 15, marginTop: 18, marginBottom: 8 },
    styleRow: { flexDirection: 'row', gap: 8, width: '100%' },
    styleOption: { flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.25)', borderWidth: 1, borderColor: T.cardBorder },
    styleOptionActive: { borderColor: T.lime, backgroundColor: 'rgba(182,255,92,0.1)' },
    styleName: { color: T.textDim, fontSize: 11, fontWeight: '700', marginTop: 6 },

    cta: { marginTop: 14, borderRadius: 20, overflow: 'hidden' },
    ctaInner: { flexDirection: 'row', alignItems: 'center', padding: 18 },
    ctaTitle: { fontSize: 20, fontWeight: '900', color: '#0E1A12' },
    ctaSub: { fontSize: 14, color: '#1E3A22', marginTop: 2, fontWeight: '600' },

    section: { marginTop: 24 },
    sectionTitle: { fontSize: 20, fontWeight: '800', color: T.text, marginBottom: 10 },
    empty: { color: T.textDim, fontSize: 14 },
    proofRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: T.card, borderRadius: 16, padding: 10, marginBottom: 8 },
    proofThumb: { width: 56, height: 56, borderRadius: 12, marginRight: 12 },
    proofIcon: { backgroundColor: 'rgba(182,255,92,0.12)', alignItems: 'center', justifyContent: 'center' },
    proofTitle: { color: T.text, fontWeight: '700', fontSize: 15 },
    proofDetail: { color: T.textDim, fontSize: 13, marginTop: 1 },
    proofMeta: { color: '#7F9886', fontSize: 11, marginTop: 2 },
    proofXp: { color: T.lime, fontWeight: '900', fontSize: 16 },

    mapContainer: { width: '100%', height: 220, borderRadius: 18, overflow: 'hidden', backgroundColor: T.card },
    map: { width: '100%', height: '100%' },

    journalInput: {
        minHeight: 90, borderColor: T.cardBorder, borderWidth: 1, borderRadius: 14, padding: 12,
        color: T.text, backgroundColor: 'rgba(0,0,0,0.3)', textAlignVertical: 'top', fontSize: 15,
    },
});
