import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useGame, todayKey } from '@/context/GameContext';
import { EXOTIC_PLANTS, RARITY, getExotic, exoticStage } from '@/constants/ExoticPlants';
import { T } from '@/constants/Theme';
import IconLabel from '@/components/IconLabel';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import BackButton, { useContentTop } from '@/components/BackButton';

const PRO_PERKS = [
  ['flower-outline', 'Grow 9 exotic plants', 'Cherry blossoms, ghost orchids, dragon\'s blood trees and more'],
  ['diamond-outline', 'Rare, Epic & Legendary', 'Collect them all and build your greenhouse'],
  ['leaf-outline', 'Use your quest leaves', 'Every verified quest earns leaves to plant and water'],
  ['book-outline', 'Plant lore', 'Facts about each species and where it grows in the wild'],
];

const HERO_PHOTOS = EXOTIC_PLANTS.filter((p) => p.image).slice(0, 3).map((p) => p.image);

// Photo when we have one, otherwise a gradient tile with the plant's icon
function PlantArt({ plant, style, iconSize, children }) {
  if (plant.image) {
    return (
      <View style={[style, { overflow: 'hidden' }]}>
        <Image source={plant.image} style={StyleSheet.absoluteFill} />
        {children}
      </View>
    );
  }
  return (
    <LinearGradient colors={plant.colors} style={style}>
      <MaterialCommunityIcons name={plant.icon} size={iconSize} color="#fff" />
      {children}
    </LinearGradient>
  );
}

function Paywall({ onUnlock }) {
  return (
    <View>
      <LinearGradient colors={['#6B3FD8', '#A974FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
        <View style={styles.heroPhotos}>
          {HERO_PHOTOS.map((src, i) => <Image key={i} source={src} style={styles.heroPhoto} />)}
        </View>
        <Text style={styles.heroTitle}>ForestFriend PRO</Text>
        <Text style={styles.heroSub}>Unlock the Exotic Greenhouse and grow plants nobody else has.</Text>
      </LinearGradient>

      {PRO_PERKS.map(([e, t, s]) => (
        <View key={t} style={styles.perk}>
          <Ionicons name={e} size={24} color={T.purple} style={{ marginRight: 14 }} />
          <View style={{ flex: 1 }}>
            <Text style={styles.perkTitle}>{t}</Text>
            <Text style={styles.perkSub}>{s}</Text>
          </View>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Sneak peek</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -18 }} contentContainerStyle={{ paddingHorizontal: 18, gap: 10 }}>
        {EXOTIC_PLANTS.map((p) => (
          <View key={p.id} style={styles.peek}>
            <PlantArt plant={p} style={styles.peekArt} iconSize={40}>
              <View style={styles.lock}><Ionicons name="lock-closed" size={14} color="#fff" /></View>
            </PlantArt>
            <Text style={styles.peekName} numberOfLines={1}>{p.name}</Text>
            <Text style={[styles.peekRarity, { color: RARITY[p.rarity].color }]}>{p.rarity}</Text>
          </View>
        ))}
      </ScrollView>

      <TouchableOpacity onPress={onUnlock} style={{ marginTop: 24, borderRadius: 18, overflow: 'hidden' }}>
        <LinearGradient colors={[T.gold, '#FF9F45']} style={styles.unlockBtn}>
          <Text style={styles.unlockText}>Unlock PRO · 7-day free trial</Text>
        </LinearGradient>
      </TouchableOpacity>
      <Text style={styles.fine}>Demo mode: no real payment is taken yet.</Text>
    </View>
  );
}

export default function ProGardenScreen() {
  const contentTop = useContentTop();
  const router = useRouter();
  const {isPro, setPro, leaves, garden, plantExotic, waterPlant } = useGame();
  const [tab, setTab] = useState('garden');

  const unlock = () => {
    setPro(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };

  const buy = (plant) => {
    if (leaves < plant.cost) {
      Alert.alert('Not enough leaves', `You need ${plant.cost - leaves} more. Complete quests to earn them.`, [
        { text: 'Later' },
        { text: 'Go to quests', onPress: () => router.push('/quests') },
      ]);
      return;
    }
    if (plantExotic(plant)) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setTab('garden');
    }
  };

  const water = (item, plant) => {
    const r = waterPlant(item.id, plant);
    if (r === 'ok') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    else if (r === 'already') Alert.alert('Already watered', 'Each plant can be watered once a day. Come back tomorrow.');
    else if (r === 'broke') Alert.alert('Not enough leaves', `Watering costs ${plant.waterCost} leaves.`);
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#241540', T.bg]} style={StyleSheet.absoluteFill} />
      <BackButton />

      <ScrollView contentContainerStyle={[styles.content, { paddingTop: contentTop }]}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Exotic Greenhouse</Text>
          {isPro && <IconLabel icon="leaf" color={T.lime} style={styles.chip} textStyle={styles.chipText}>{leaves}</IconLabel>}
        </View>

        {!isPro ? (
          <Paywall onUnlock={unlock} />
        ) : (
          <>
            <View style={styles.tabs}>
              {[['garden', `My plants (${garden.length})`], ['shop', 'Seed shop']].map(([k, label]) => (
                <TouchableOpacity key={k} onPress={() => setTab(k)} style={[styles.tab, tab === k && styles.tabActive]}>
                  <Text style={[styles.tabText, tab === k && { color: '#0E1A12' }]}>{label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {tab === 'garden' ? (
              garden.length === 0 ? (
                <View style={styles.emptyBox}>
                  <MaterialCommunityIcons name="sprout-outline" size={48} color={T.textDim} />
                  <Text style={styles.emptyText}>Your greenhouse is empty. Grab your first exotic seed in the shop!</Text>
                </View>
              ) : (
                garden.map((item) => {
                  const plant = getExotic(item.plantId);
                  if (!plant) return null;
                  const st = exoticStage(item.growth);
                  const grown = item.growth >= 100;
                  const wateredToday = item.lastWatered === todayKey();
                  return (
                    <View key={item.id} style={styles.plantCard}>
                      {grown && plant.image ? (
                        <Image source={plant.image} style={styles.plantArt} />
                      ) : (
                        <LinearGradient colors={grown ? plant.colors : ['#2A3B30', '#1A2A1F']} style={styles.plantArt}>
                          <MaterialCommunityIcons name={grown ? plant.icon : st.icon} size={44} color="#fff" />
                        </LinearGradient>
                      )}
                      <View style={{ flex: 1, marginLeft: 14 }}>
                        <Text style={styles.plantName}>{plant.name}</Text>
                        <Text style={[styles.plantRarity, { color: RARITY[plant.rarity].color }]}>{plant.rarity} · {st.label}</Text>
                        <View style={styles.bar}><View style={[styles.barFill, { width: `${item.growth}%`, backgroundColor: RARITY[plant.rarity].color }]} /></View>
                        {grown ? (
                          <Text style={styles.fact}>{plant.fact}</Text>
                        ) : (
                          <TouchableOpacity
                            style={[styles.waterBtn, wateredToday && { opacity: 0.4 }]}
                            onPress={() => water(item, plant)}
                          >
                            <Text style={styles.waterText}>{wateredToday ? 'Watered today' : `Water (${plant.waterCost} leaves)`}</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    </View>
                  );
                })
              )
            ) : (
              EXOTIC_PLANTS.map((plant) => (
                <View key={plant.id} style={styles.shopCard}>
                  <PlantArt plant={plant} style={styles.shopArt} iconSize={30} />
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <Text style={styles.plantName}>{plant.name}</Text>
                    <Text style={[styles.plantRarity, { color: RARITY[plant.rarity].color }]}>{plant.rarity} · {plant.origin}</Text>
                    <Text style={styles.shopMeta}>{Math.ceil(100 / plant.growthPerWater)} waterings to fully grow</Text>
                  </View>
                  <TouchableOpacity style={[styles.buyBtn, leaves < plant.cost && { opacity: 0.45 }]} onPress={() => buy(plant)}>
                    <IconLabel icon="leaf" color="#0E1A12" textStyle={styles.buyText}>{plant.cost}</IconLabel>
                  </TouchableOpacity>
                </View>
              ))
            )}

            <TouchableOpacity onPress={() => setPro(false)} style={{ marginTop: 30, alignSelf: 'center' }}>
              <Text style={styles.fine}>Demo: turn off PRO</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: T.bg },
  content: { paddingHorizontal: 18, paddingBottom: 50 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 30, fontWeight: '900', color: T.text, flexShrink: 1 },
  chip: { backgroundColor: T.card, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 14 },
  chipText: { color: T.text, fontWeight: '800' },

  hero: { borderRadius: 24, padding: 24, alignItems: 'center', marginBottom: 18 },
  heroPhotos: { flexDirection: 'row', gap: 8 },
  heroPhoto: { width: 76, height: 76, borderRadius: 16, borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)' },
  heroTitle: { color: '#fff', fontSize: 28, fontWeight: '900', marginTop: 8 },
  heroSub: { color: '#EADFFF', fontSize: 15, textAlign: 'center', marginTop: 6 },
  perk: { flexDirection: 'row', alignItems: 'center', backgroundColor: T.card, borderRadius: 16, padding: 14, marginBottom: 8 },
  perkTitle: { color: T.text, fontWeight: '800', fontSize: 16 },
  perkSub: { color: T.textDim, fontSize: 13, marginTop: 2 },
  sectionTitle: { color: T.text, fontSize: 20, fontWeight: '800', marginTop: 18, marginBottom: 10 },
  peek: { width: 110 },
  peekArt: { height: 110, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  lock: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 10, padding: 4 },
  peekName: { color: T.text, fontWeight: '700', marginTop: 6, fontSize: 13 },
  peekRarity: { fontSize: 12, fontWeight: '800' },
  unlockBtn: { paddingVertical: 18, alignItems: 'center' },
  unlockText: { color: '#2A1A00', fontSize: 18, fontWeight: '900' },
  fine: { color: '#8B8BA0', fontSize: 12, textAlign: 'center', marginTop: 8 },

  tabs: { flexDirection: 'row', backgroundColor: T.card, borderRadius: 16, padding: 4, marginBottom: 16 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 12, alignItems: 'center' },
  tabActive: { backgroundColor: T.purple },
  tabText: { color: T.text, fontWeight: '800' },

  emptyBox: { alignItems: 'center', padding: 30, backgroundColor: T.card, borderRadius: 20 },
  emptyText: { color: T.textDim, fontSize: 15, textAlign: 'center', marginTop: 10 },

  plantCard: { flexDirection: 'row', backgroundColor: T.card, borderRadius: 20, padding: 12, marginBottom: 10, alignItems: 'center' },
  plantArt: { width: 96, height: 96, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  plantName: { color: T.text, fontSize: 17, fontWeight: '800' },
  plantRarity: { fontSize: 13, fontWeight: '700', marginTop: 2 },
  bar: { height: 8, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 4, marginTop: 8, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  waterBtn: { marginTop: 8, backgroundColor: 'rgba(92,200,255,0.18)', borderRadius: 10, paddingVertical: 7, alignItems: 'center' },
  waterText: { color: T.blue, fontWeight: '800', fontSize: 13 },
  fact: { color: T.textDim, fontSize: 12, marginTop: 6, lineHeight: 17 },

  shopCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: T.card, borderRadius: 20, padding: 12, marginBottom: 10 },
  shopArt: { width: 64, height: 64, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  shopMeta: { color: T.textDim, fontSize: 12, marginTop: 3 },
  buyBtn: { backgroundColor: T.lime, paddingHorizontal: 12, paddingVertical: 10, borderRadius: 12 },
  buyText: { color: '#0E1A12', fontWeight: '900' },
});
