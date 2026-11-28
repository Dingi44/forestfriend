import React, { useCallback, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { getQuest, PROOF_LABELS } from '@/constants/Quests';
import { useGame } from '@/context/GameContext';
import { T } from '@/constants/Theme';
import StepProof from '@/components/proof/StepProof';
import RepProof from '@/components/proof/RepProof';
import GpsProof from '@/components/proof/GpsProof';
import PhotoProof from '@/components/proof/PhotoProof';
import { BigButton } from '@/components/proof/ProofUI';
import BackButton, { useContentTop } from '@/components/BackButton';

const PROOF_COMPONENTS = { steps: StepProof, reps: RepProof, gps: GpsProof, photo: PhotoProof };

export default function QuestScreen() {
  const contentTop = useContentTop();
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const quest = getQuest(id);
  const { completeQuest, isQuestDoneToday, stage } = useGame();
  const [result, setResult] = useState(null); // 'won' | 'dupe'

  const onVerified = useCallback(
    (proof) => {
      const ok = completeQuest(quest, proof);
      setResult(ok ? 'won' : 'dupe');
      if (ok) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    },
    [completeQuest, quest]
  );

  if (!quest) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <Text style={styles.title}>Quest not found</Text>
      </View>
    );
  }

  const Proof = PROOF_COMPONENTS[quest.proof];
  const alreadyDone = isQuestDoneToday(quest.id) && !result;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1D3B24', T.bg]} style={StyleSheet.absoluteFill} />
      <BackButton />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: contentTop }]}>
        <View style={styles.iconCircle}><Ionicons name={quest.icon} size={40} color={T.lime} /></View>
        <Text style={styles.title}>{quest.title}</Text>
        <View style={styles.badges}>
          <View style={styles.badge}><Text style={styles.badgeText}>+{quest.xp} XP</Text></View>
          <View style={styles.badge}><Text style={styles.badgeText}>+{quest.leaves} leaves</Text></View>
          <View style={styles.badge}>
            <Ionicons name={PROOF_LABELS[quest.proof].icon} size={13} color={T.lime} />
            <Text style={styles.badgeText}> {PROOF_LABELS[quest.proof].label}</Text>
          </View>
        </View>
        <Text style={styles.blurb}>{quest.blurb}</Text>

        {result === 'won' ? (
          <View style={styles.win}>
            <Ionicons name="checkmark-circle" size={64} color={T.lime} />
            <Text style={styles.winTitle}>Verified!</Text>
            <Text style={styles.winText}>+{quest.xp} XP and +{quest.leaves} leaves added. Your tree is now: {stage.name}</Text>
            <BigButton title="Back to quests" onPress={() => router.back()} />
          </View>
        ) : result === 'dupe' || alreadyDone ? (
          <View style={styles.win}>
            <Ionicons name="time-outline" size={64} color={T.textDim} />
            <Text style={styles.winTitle}>Already done today</Text>
            <Text style={styles.winText}>Come back tomorrow to do it again and keep your streak going.</Text>
            <BigButton title="Back to quests" onPress={() => router.back()} />
          </View>
        ) : (
          <Proof quest={quest} onVerified={onVerified} />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: T.bg, alignItems: 'center' },
  content: { paddingHorizontal: 22, paddingBottom: 50, alignItems: 'center' },
  iconCircle: { width: 84, height: 84, borderRadius: 42, backgroundColor: 'rgba(182,255,92,0.12)', alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 30, fontWeight: '900', color: T.text, textAlign: 'center', marginTop: 6 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 12 },
  badge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(182,255,92,0.12)', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20 },
  badgeText: { color: T.lime, fontWeight: '700', fontSize: 13 },
  blurb: { color: T.textDim, fontSize: 16, textAlign: 'center', marginTop: 14, lineHeight: 23 },
  win: { width: '100%', alignItems: 'center', marginTop: 30, backgroundColor: T.card, borderRadius: 24, padding: 24 },
  winTitle: { color: T.lime, fontSize: 28, fontWeight: '900', marginTop: 6 },
  winText: { color: T.text, fontSize: 16, textAlign: 'center', marginTop: 8, lineHeight: 22 },
});
