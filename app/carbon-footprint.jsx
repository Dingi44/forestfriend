import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ScrollView, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { T } from '@/constants/Theme';
import BackButton, { useContentTop } from '@/components/BackButton';

const CO2_OFFSET_PER_TREE = 21; // kg absorbed by one tree per year
const KG_PER_PHONE_CHARGE = 0.008;
const KG_PER_STREAM_HOUR = 0.036;

const streamingDuration = (kg) => {
    const hours = kg / KG_PER_STREAM_HOUR;
    return hours < 24 * 365 ? `${Math.round(hours).toLocaleString()} hours` : `${(hours / 24 / 365).toFixed(1)} years`;
};

// Rough, rounded emission factors (kg CO₂e). Good enough for awareness, not an audit.
const TEEN_FIELDS = [
    { key: 'carKm', icon: 'car-outline', label: 'Km in a car per week (lifts, rides)', placeholder: 'e.g. 40', factor: 0.192, per: 52, tipQuest: 'ditch-the-car', tip: 'Walking, biking or skating is 0 kg. Try the "Ditch the Car Ride" quest.' },
    { key: 'busKm', icon: 'bus-outline', label: 'Km by bus/tram per week', placeholder: 'e.g. 20', factor: 0.1, per: 52, tip: 'Already a solid choice, about half a car per km. Respect.' },
    { key: 'streamH', icon: 'phone-portrait-outline', label: 'Hours of streaming per day (TikTok, YouTube, Netflix)', placeholder: 'e.g. 3', factor: KG_PER_STREAM_HOUR, per: 365, tip: 'Lower the video quality on mobile data, and download instead of re-streaming playlists.' },
    { key: 'gameH', icon: 'game-controller-outline', label: 'Hours of console/PC gaming per day', placeholder: 'e.g. 2', factor: 0.08, per: 365, tip: 'Turn on power-saving mode and fully switch off instead of leaving it on standby.' },
    { key: 'clothes', icon: 'shirt-outline', label: 'New clothing items bought per month', placeholder: 'e.g. 2', factor: 12, per: 12, tipQuest: 'thrift-flip', tip: 'Fast fashion is a big one. Thrift, swap or upcycle with the "Thrift Flip" quest.' },
    { key: 'orders', icon: 'cube-outline', label: 'Online orders delivered per month', placeholder: 'e.g. 3', factor: 1, per: 12, tip: 'Bundle orders together and skip express shipping. Fewer trips, less packaging.' },
    { key: 'meat', icon: 'fast-food-outline', label: 'Meat or fast-food meals per week', placeholder: 'e.g. 7', factor: 2.5, per: 52, tipQuest: 'plant-plate', tip: 'Swap a few for veggie meals. The "Plant-Based Plate" quest makes it count.' },
    { key: 'shower', icon: 'water-outline', label: 'Minutes in the shower per day', placeholder: 'e.g. 10', factor: 0.1, per: 365, tip: 'Cut 2 minutes and you save ~70 kg a year. Shower to one song, not a whole album.' },
];

const HOUSEHOLD_FIELDS = [
    { key: 'carKm', icon: 'car-outline', label: 'Kilometers driven per week', placeholder: 'e.g. 100', factor: 0.192, per: 52, tip: 'Combine errands into one trip, carpool, or try public transport once a week.' },
    { key: 'kwh', icon: 'bulb-outline', label: 'Electricity used per month (kWh)', placeholder: 'e.g. 300', factor: 0.475, per: 12, tip: 'Switch to LED bulbs and a green energy tariff if you can.' },
    { key: 'meat', icon: 'restaurant-outline', label: 'Meat-based meals per week', placeholder: 'e.g. 7', factor: 2.5, per: 52, tip: 'Meat-free days add up fast across a whole family.' },
];

const TEEN_EXAMPLES = [
    { name: 'Gamer Gabe', icon: 'game-controller-outline', values: { carKm: 20, busKm: 0, streamH: 2, gameH: 4, clothes: 1, orders: 3, meat: 10, shower: 10 } },
    { name: 'Sporty Sam', icon: 'football-outline', values: { carKm: 60, busKm: 10, streamH: 1, gameH: 0.5, clothes: 2, orders: 1, meat: 12, shower: 15 } },
    { name: 'Haul Hailey', icon: 'bag-handle-outline', values: { carKm: 30, busKm: 20, streamH: 3, gameH: 0, clothes: 8, orders: 6, meat: 7, shower: 12 } },
    { name: 'Eco Ellie', icon: 'leaf-outline', values: { carKm: 0, busKm: 15, streamH: 1, gameH: 0.5, clothes: 0, orders: 0, meat: 1, shower: 5 } },
];

const HOUSEHOLD_EXAMPLES = [
    { name: 'City flat', icon: 'business-outline', values: { carKm: 30, kwh: 180, meat: 5 } },
    { name: 'Suburban family', icon: 'home-outline', values: { carKm: 250, kwh: 450, meat: 10 } },
];

export default function CarbonFootprintScreen() {
  const contentTop = useContentTop();
    const router = useRouter();
    const [mode, setMode] = useState('teen');
    const [values, setValues] = useState({});
    const [result, setResult] = useState(null);
    const [activeExample, setActiveExample] = useState(null);
    const fade = useRef(new Animated.Value(0)).current;

    const fields = mode === 'teen' ? TEEN_FIELDS : HOUSEHOLD_FIELDS;
    const examples = mode === 'teen' ? TEEN_EXAMPLES : HOUSEHOLD_EXAMPLES;

    const switchMode = (m) => {
        setMode(m);
        setValues({});
        setResult(null);
        setActiveExample(null);
    };

    const calculate = (vals = values) => {
        const breakdown = fields
            .map((f) => ({ ...f, kg: (parseFloat(String(vals[f.key] ?? '').replace(',', '.')) || 0) * f.factor * f.per }))
            .sort((a, b) => b.kg - a.kg);
        const total = breakdown.reduce((s, b) => s + b.kg, 0);
        setResult({ total, breakdown, trees: Math.ceil(total / CO2_OFFSET_PER_TREE) });
        fade.setValue(0);
        Animated.timing(fade, { toValue: 1, duration: 600, useNativeDriver: true }).start();
    };

    const loadExample = (ex) => {
        const v = Object.fromEntries(Object.entries(ex.values).map(([k, n]) => [k, String(n)]));
        setValues(v);
        setActiveExample(ex.name);
        calculate(v);
    };

    const top = result?.breakdown.find((b) => b.kg > 0);

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#173B28', T.bg]} style={StyleSheet.absoluteFill} />
            <BackButton />

            <ScrollView contentContainerStyle={[styles.content, { paddingTop: contentTop }]} keyboardShouldPersistTaps="handled">
                <Text style={styles.title}>CO₂ Tracker</Text>
                <Text style={styles.subtitle}>How much CO₂ does your life make in a year? And how many trees would it take to absorb it?</Text>

                <View style={styles.toggle}>
                    {[['teen', 'Teen life'], ['household', 'Household']].map(([k, label]) => (
                        <TouchableOpacity key={k} onPress={() => switchMode(k)} style={[styles.toggleBtn, mode === k && styles.toggleActive]}>
                            <Text style={[styles.toggleText, mode === k && { color: '#0E1A12' }]}>{label}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <Text style={styles.sectionTitle}>Try an example {mode === 'teen' ? 'teen' : 'home'}</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
                    {examples.map((ex) => (
                        <TouchableOpacity key={ex.name} onPress={() => loadExample(ex)} style={[styles.exChip, activeExample === ex.name && styles.exChipActive]}>
                            <Ionicons name={ex.icon} size={26} color={activeExample === ex.name ? T.lime : T.text} />
                            <Text style={styles.exName}>{ex.name}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                <Text style={styles.sectionTitle}>Or enter your own</Text>
                {fields.map((f) => (
                    <View key={f.key} style={styles.inputGroup}>
                        <View style={styles.labelRow}>
                            <Ionicons name={f.icon} size={16} color={T.textDim} />
                            <Text style={styles.label}>{f.label}</Text>
                        </View>
                        <TextInput
                            style={styles.input}
                            keyboardType="decimal-pad"
                            placeholder={f.placeholder}
                            placeholderTextColor="#6F8A77"
                            value={values[f.key] ?? ''}
                            onChangeText={(t) => { setValues((v) => ({ ...v, [f.key]: t })); setActiveExample(null); }}
                        />
                    </View>
                ))}

                <TouchableOpacity onPress={() => calculate()} style={{ borderRadius: 16, overflow: 'hidden', marginTop: 8 }}>
                    <LinearGradient colors={[T.lime, '#5EDC6A']} style={styles.button}>
                        <Text style={styles.buttonText}>Calculate my footprint</Text>
                    </LinearGradient>
                </TouchableOpacity>

                {result && (
                    <Animated.View style={[styles.results, { opacity: fade }]}>
                        {activeExample && <Text style={styles.resultFor}>Results for {activeExample}</Text>}
                        <Text style={styles.bigNumber}>{Math.round(result.total).toLocaleString()} kg</Text>
                        <Text style={styles.bigLabel}>CO₂ per year</Text>

                        <View style={styles.treesRow}>
                            <Ionicons name="leaf" size={28} color={T.lime} />
                            <Text style={styles.treesText}>{result.trees} trees needed to offset this</Text>
                        </View>

                        {result.total > 0 && (
                            <View style={styles.compare}>
                                <Text style={styles.compareTitle}>That's the same as…</Text>
                                <Text style={styles.compareItem}>Charging your phone {Math.round(result.total / KG_PER_PHONE_CHARGE).toLocaleString()} times</Text>
                                <Text style={styles.compareItem}>Streaming video for {streamingDuration(result.total)} non-stop</Text>
                            </View>
                        )}

                        <Text style={styles.breakTitle}>Where it comes from</Text>
                        {result.breakdown.map((b) => (
                            <View key={b.key} style={styles.breakRow}>
                                <Ionicons name={b.icon} size={16} color={T.textDim} style={styles.breakLabel} />
                                <View style={styles.breakTrack}>
                                    <View style={[styles.breakFill, { width: `${result.total ? (b.kg / result.total) * 100 : 0}%` }]} />
                                </View>
                                <Text style={styles.breakKg}>{Math.round(b.kg)} kg</Text>
                            </View>
                        ))}

                        {top && (
                            <View style={styles.tipBox}>
                                <Text style={styles.tipTitle}>Biggest win: {top.label.split('(')[0].trim()}</Text>
                                <Text style={styles.tipText}>{top.tip}</Text>
                                {top.tipQuest && (
                                    <TouchableOpacity onPress={() => router.push(`/quest/${top.tipQuest}`)} style={styles.tipBtn}>
                                        <Text style={styles.tipBtnText}>Start the quest →</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        )}

                        <Text style={styles.fine}>Estimates use rounded average emission factors. Real numbers depend on where you live and how your energy is made.</Text>
                    </Animated.View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: T.bg },
    content: { paddingHorizontal: 20, paddingBottom: 60 },

    title: { fontSize: 36, fontWeight: '900', color: T.text },
    subtitle: { fontSize: 15, color: T.textDim, marginTop: 4, lineHeight: 21 },

    toggle: { flexDirection: 'row', backgroundColor: T.card, borderRadius: 16, padding: 4, marginTop: 18 },
    toggleBtn: { flex: 1, paddingVertical: 11, borderRadius: 12, alignItems: 'center' },
    toggleActive: { backgroundColor: T.lime },
    toggleText: { color: T.text, fontWeight: '800', fontSize: 15 },

    sectionTitle: { color: T.text, fontSize: 18, fontWeight: '800', marginTop: 22, marginBottom: 10 },
    exChip: { backgroundColor: T.card, borderRadius: 16, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center', borderWidth: 1, borderColor: T.cardBorder, minWidth: 100 },
    exChipActive: { borderColor: T.lime, backgroundColor: 'rgba(182,255,92,0.12)' },
    labelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
    exName: { color: T.text, fontWeight: '700', marginTop: 4, fontSize: 13 },

    inputGroup: { marginBottom: 12 },
    label: { fontSize: 15, color: T.text, fontWeight: '600', flexShrink: 1 },
    input: { height: 50, backgroundColor: T.card, borderRadius: 14, paddingHorizontal: 15, color: T.text, fontSize: 16, borderWidth: 1, borderColor: T.cardBorder },

    button: { paddingVertical: 16, alignItems: 'center' },
    buttonText: { color: '#0E1A12', fontSize: 18, fontWeight: '900' },

    results: { backgroundColor: T.card, padding: 20, borderRadius: 22, marginTop: 24, borderWidth: 1, borderColor: T.cardBorder },
    resultFor: { color: T.lime, fontWeight: '800', textAlign: 'center', marginBottom: 4 },
    bigNumber: { color: T.text, fontSize: 46, fontWeight: '900', textAlign: 'center' },
    bigLabel: { color: T.textDim, textAlign: 'center', marginTop: -4 },
    treesRow: { alignItems: 'center', marginTop: 16 },
    treesText: { color: T.lime, fontWeight: '800', fontSize: 16, marginTop: 6 },
    compare: { backgroundColor: 'rgba(0,0,0,0.25)', borderRadius: 14, padding: 14, marginTop: 16 },
    compareTitle: { color: T.text, fontWeight: '800', marginBottom: 6 },
    compareItem: { color: T.textDim, fontSize: 14, marginVertical: 2 },
    breakTitle: { color: T.text, fontWeight: '800', fontSize: 16, marginTop: 18, marginBottom: 8 },
    breakRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 4 },
    breakLabel: { width: 28 },
    breakTrack: { flex: 1, height: 10, borderRadius: 5, backgroundColor: 'rgba(255,255,255,0.1)', overflow: 'hidden' },
    breakFill: { height: '100%', borderRadius: 5, backgroundColor: T.lime },
    breakKg: { width: 70, textAlign: 'right', color: T.text, fontWeight: '700', fontSize: 13 },
    tipBox: { backgroundColor: 'rgba(182,255,92,0.1)', borderRadius: 14, padding: 14, marginTop: 18, borderWidth: 1, borderColor: 'rgba(182,255,92,0.35)' },
    tipTitle: { color: T.lime, fontWeight: '900', fontSize: 15 },
    tipText: { color: T.text, fontSize: 14, marginTop: 4, lineHeight: 20 },
    tipBtn: { marginTop: 10, alignSelf: 'flex-start', backgroundColor: T.lime, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
    tipBtnText: { color: '#0E1A12', fontWeight: '900' },
    fine: { color: '#7F9886', fontSize: 11, marginTop: 16, textAlign: 'center', lineHeight: 16 },
});
