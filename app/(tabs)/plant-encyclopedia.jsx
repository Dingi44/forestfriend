import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, Image, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HEALING_PLANTS, TREES, BENEFITS, EVIDENCE } from '@/constants/Plants';
import { T } from '@/constants/Theme';

const FILTERS = [
    { key: 'all', label: 'All' },
    { key: 'healing', label: 'Healing' },
    { key: 'trees', label: 'Trees' },
    ...['calm', 'sleep', 'focus', 'tummy', 'skin', 'immunity', 'pain', 'breathing'].map((k) => ({ key: k, ...BENEFITS[k] })),
];

const MIND_FILTERS = ['calm', 'sleep', 'focus'];

const ITEMS = [
    ...HEALING_PLANTS.map((p) => ({ ...p, kind: 'healing' })),
    ...TREES.map((t) => ({ ...t, kind: 'tree', benefits: ['planet'] })),
];

function CardImage({ image, name }) {
    return (
        <View style={styles.imageWrapper}>
            <Image source={image} style={styles.image} />
            <LinearGradient colors={['transparent', 'rgba(0,0,0,0.75)']} style={styles.gradient} />
            <Text style={styles.cardName}>{name}</Text>
        </View>
    );
}

function HealingCard({ plant, open, onToggle }) {
    const ev = EVIDENCE[plant.evidence];
    return (
        <TouchableOpacity activeOpacity={0.85} onPress={onToggle} style={styles.card}>
            <CardImage image={plant.image} name={plant.name} />
            <View style={styles.body}>
                <View style={styles.row}>
                    <Text style={styles.latin}>{plant.latin}</Text>
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={T.textDim} />
                </View>
                <View style={styles.tags}>
                    {plant.benefits.map((b) => (
                        <View key={b} style={styles.tag}>
                            <Ionicons name={BENEFITS[b].icon} size={12} color={T.lime} />
                            <Text style={styles.tagText}>{BENEFITS[b].label}</Text>
                        </View>
                    ))}
                </View>

                {open && (
                    <View style={styles.details}>
                        <View style={[styles.evidence, { borderColor: ev.color }]}>
                            <Text style={[styles.evidenceText, { color: ev.color }]}>{ev.label}</Text>
                        </View>
                        <Text style={styles.about}>{plant.about}</Text>

                        <Text style={styles.subhead}>How people use it</Text>
                        {plant.uses.map((u) => (
                            <Text key={u} style={styles.bullet}>•  {u}</Text>
                        ))}

                        <View style={styles.caution}>
                            <View style={styles.row}>
                                <Ionicons name="warning-outline" size={15} color={T.gold} />
                                <Text style={styles.cautionTitle}>Safety</Text>
                            </View>
                            <Text style={styles.cautionText}>{plant.caution}</Text>
                        </View>

                        <Text style={styles.subhead}>Grow your own</Text>
                        <Text style={styles.about}>{plant.grow}</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );
}

function TreeCard({ tree, open, onToggle }) {
    return (
        <TouchableOpacity activeOpacity={0.85} onPress={onToggle} style={styles.card}>
            <CardImage image={tree.image} name={tree.name} />
            <View style={styles.body}>
                <View style={styles.row}>
                    <View style={styles.metaRow}>
                        <Ionicons name="earth-outline" size={14} color={T.textDim} />
                        <Text style={styles.meta}>{tree.habitat}</Text>
                        <Ionicons name="cloud-outline" size={14} color={T.textDim} style={{ marginLeft: 12 }} />
                        <Text style={styles.meta}>{tree.co2Absorption} CO₂</Text>
                    </View>
                    <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={20} color={T.textDim} />
                </View>
                {open && <Text style={[styles.about, { marginTop: 10 }]}>{tree.description}</Text>}
            </View>
        </TouchableOpacity>
    );
}

export default function PlantEncyclopediaScreen() {
    const insets = useSafeAreaInsets();
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('all');
    const [openId, setOpenId] = useState(null);

    const items = useMemo(() => {
        const q = query.trim().toLowerCase();
        return ITEMS.filter((it) => {
            if (filter === 'healing' && it.kind !== 'healing') return false;
            if (filter === 'trees' && it.kind !== 'tree') return false;
            if (!['all', 'healing', 'trees'].includes(filter) && !it.benefits.includes(filter)) return false;
            if (!q) return true;
            const haystack = [it.name, it.latin, ...it.benefits.map((b) => BENEFITS[b].label)].join(' ').toLowerCase();
            return haystack.includes(q);
        });
    }, [query, filter]);

    const header = (
        <View>
            <Text style={styles.title}>Plant Encyclopedia</Text>
            <Text style={styles.subtitle}>Plants that support your mind and body, and the trees that keep the planet healthy.</Text>

            <View style={styles.search}>
                <Ionicons name="search" size={18} color={T.textDim} />
                <TextInput
                    style={styles.searchInput}
                    placeholder="Search lavender, sleep, focus…"
                    placeholderTextColor="#6F8A77"
                    value={query}
                    onChangeText={setQuery}
                />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipScroll} contentContainerStyle={styles.chipRow}>
                {FILTERS.map((f) => {
                    const active = filter === f.key;
                    return (
                        <TouchableOpacity key={f.key} onPress={() => setFilter(f.key)} style={[styles.chip, active && styles.chipActive]}>
                            {f.icon && <Ionicons name={f.icon} size={14} color={active ? '#0E1A12' : T.textDim} />}
                            <Text style={[styles.chipText, active && { color: '#0E1A12' }]}>{f.label}</Text>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            {MIND_FILTERS.includes(filter) && (
                <View style={styles.support}>
                    <Text style={styles.supportText}>
                        Plants can help you unwind, but they're an extra, not a fix. If you've been feeling low or anxious for a while, talk to someone you trust: a friend, parent, teacher or doctor.
                    </Text>
                </View>
            )}
        </View>
    );

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#173B28', T.bg]} style={StyleSheet.absoluteFill} />
            <FlatList
                data={items}
                keyExtractor={(it) => it.id}
                ListHeaderComponent={header}
                contentContainerStyle={[styles.list, { paddingTop: insets.top + 16 }]}
                keyboardShouldPersistTaps="handled"
                renderItem={({ item }) => {
                    const toggle = () => setOpenId(openId === item.id ? null : item.id);
                    return item.kind === 'healing'
                        ? <HealingCard plant={item} open={openId === item.id} onToggle={toggle} />
                        : <TreeCard tree={item} open={openId === item.id} onToggle={toggle} />;
                }}
                ListEmptyComponent={<Text style={styles.empty}>No plants match that search.</Text>}
                ListFooterComponent={
                    <Text style={styles.disclaimer}>
                        For info only, not medical advice. Check with a doctor or pharmacist before trying plant remedies, especially if you take medication, are pregnant, or have allergies.
                    </Text>
                }
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: T.bg },
    list: { paddingHorizontal: 16, paddingBottom: 40 },

    title: { fontSize: 32, fontWeight: '900', color: T.text },
    subtitle: { color: T.textDim, fontSize: 15, marginTop: 4, lineHeight: 21 },

    search: { flexDirection: 'row', alignItems: 'center', backgroundColor: T.card, borderRadius: 16, paddingHorizontal: 14, marginTop: 16, borderWidth: 1, borderColor: T.cardBorder },
    searchInput: { flex: 1, color: T.text, fontSize: 16, paddingVertical: 12, marginLeft: 8 },

    chipScroll: { marginHorizontal: -16, marginTop: 12 },
    chipRow: { paddingHorizontal: 16, gap: 8 },
    chip: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: T.card, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: T.cardBorder },
    chipActive: { backgroundColor: T.lime, borderColor: T.lime },
    chipText: { color: T.text, fontWeight: '700', fontSize: 14 },

    support: { backgroundColor: 'rgba(255,107,154,0.12)', borderColor: 'rgba(255,107,154,0.4)', borderWidth: 1, borderRadius: 14, padding: 12, marginTop: 12 },
    supportText: { color: '#FFE0EA', fontSize: 13, lineHeight: 19 },

    card: { backgroundColor: T.card, borderRadius: 20, overflow: 'hidden', marginTop: 14, borderWidth: 1, borderColor: T.cardBorder },
    imageWrapper: { width: '100%', height: 180 },
    image: { width: '100%', height: '100%' },
    gradient: { position: 'absolute', bottom: 0, left: 0, right: 0, height: '60%' },
    cardName: { position: 'absolute', bottom: 12, left: 14, fontSize: 24, fontWeight: '900', color: '#fff' },

    body: { padding: 14 },
    row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6 },
    latin: { color: T.textDim, fontSize: 13, fontStyle: 'italic', flex: 1 },
    tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
    tag: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(182,255,92,0.12)', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 4 },
    tagText: { color: T.lime, fontSize: 12, fontWeight: '700' },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: 5, flex: 1, flexWrap: 'wrap' },
    meta: { color: T.textDim, fontSize: 13 },

    details: { marginTop: 14 },
    evidence: { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, marginBottom: 10 },
    evidenceText: { fontSize: 12, fontWeight: '800' },
    about: { color: T.text, fontSize: 14, lineHeight: 21 },
    subhead: { color: T.text, fontWeight: '800', fontSize: 15, marginTop: 14, marginBottom: 4 },
    bullet: { color: T.textDim, fontSize: 14, lineHeight: 21 },
    caution: { backgroundColor: 'rgba(255,209,102,0.12)', borderRadius: 12, padding: 10, marginTop: 14 },
    cautionTitle: { color: T.gold, fontWeight: '900', fontSize: 13, flex: 1 },
    cautionText: { color: '#FFF1CC', fontSize: 13, lineHeight: 19, marginTop: 4 },

    empty: { color: T.textDim, textAlign: 'center', marginTop: 30, fontSize: 15 },
    disclaimer: { color: '#7F9886', fontSize: 12, textAlign: 'center', marginTop: 24, lineHeight: 17, paddingHorizontal: 8 },
});
