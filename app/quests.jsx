import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { QUESTS, PROOF_LABELS } from '@/constants/Quests';
import { useGame } from '@/context/GameContext';
import { T } from '@/constants/Theme';
import IconLabel from '@/components/IconLabel';
import BackButton, { useContentTop } from '@/components/BackButton';

export default function QuestsScreen() {
  const contentTop = useContentTop();
  const router = useRouter();
  const { isQuestDoneToday, streak, leaves, xp } = useGame();
  const doneCount = QUESTS.filter((q) => isQuestDoneToday(q.id)).length;

  const renderGroup = (category, title) => (
    <View style={{ width: '100%' }}>
      <Text style={styles.groupTitle}>{title}</Text>
      {QUESTS.filter((q) => q.category === category).map((q) => {
        const done = isQuestDoneToday(q.id);
        const proof = PROOF_LABELS[q.proof];
        return (
          <TouchableOpacity
            key={q.id}
            style={[styles.card, done && styles.cardDone]}
            onPress={() => router.push(`/quest/${q.id}`)}
            disabled={done}
          >
            <View style={styles.iconBox}><Ionicons name={q.icon} size={22} color={T.lime} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{q.title}</Text>
              <View style={styles.metaRow}>
                <Ionicons name={proof.icon} size={13} color={T.textDim} />
                <Text style={styles.meta}> {proof.label}</Text>
              </View>
            </View>
            {done ? (
              <Ionicons name="checkmark-circle" size={30} color={T.lime} />
            ) : (
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.xp}>+{q.xp} XP</Text>
                <Text style={styles.leaves}>+{q.leaves} leaves</Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1D3B24', T.bg]} style={StyleSheet.absoluteFill} />
      <BackButton />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: contentTop }]}>
        <Text style={styles.title}>Daily Quests</Text>
        <Text style={styles.subtitle}>Real actions only. Every quest needs proof.</Text>

        <View style={styles.statsRow}>
          <View style={styles.stat}><IconLabel icon="flame" color={T.gold} size={18} textStyle={styles.statVal}>{streak}</IconLabel><Text style={styles.statLbl}>day streak</Text></View>
          <View style={styles.stat}><Text style={styles.statVal}>{doneCount}/{QUESTS.length}</Text><Text style={styles.statLbl}>done today</Text></View>
          <View style={styles.stat}><IconLabel icon="leaf" color={T.lime} size={18} textStyle={styles.statVal}>{leaves}</IconLabel><Text style={styles.statLbl}>leaves</Text></View>
        </View>

        {renderGroup('Move', 'Move your body')}
        {renderGroup('Eco', 'Eco actions')}

        <Text style={styles.footer}>Quests reset at midnight. Total XP: {xp}</Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: T.bg },
  content: { paddingHorizontal: 18, paddingBottom: 40, alignItems: 'center' },
  title: { fontSize: 36, fontWeight: '900', color: T.text },
  subtitle: { fontSize: 15, color: T.textDim, marginTop: 4, marginBottom: 18, textAlign: 'center' },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  stat: { flex: 1, backgroundColor: T.card, borderRadius: 16, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: T.cardBorder },
  statVal: { color: T.text, fontSize: 20, fontWeight: '800' },
  statLbl: { color: T.textDim, fontSize: 12, marginTop: 2 },
  groupTitle: { color: T.text, fontSize: 20, fontWeight: '800', marginTop: 18, marginBottom: 8 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: T.card, borderRadius: 18, padding: 14,
    marginBottom: 10, borderWidth: 1, borderColor: T.cardBorder,
  },
  cardDone: { opacity: 0.5, borderColor: T.lime },
  iconBox: { width: 44, height: 44, borderRadius: 12, backgroundColor: 'rgba(182,255,92,0.12)', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  cardTitle: { color: T.text, fontSize: 17, fontWeight: '700' },
  metaRow: { flexDirection: 'row', alignItems: 'center', marginTop: 3 },
  meta: { color: T.textDim, fontSize: 13 },
  xp: { color: T.lime, fontWeight: '800', fontSize: 15 },
  leaves: { color: T.textDim, fontSize: 13, marginTop: 2 },
  footer: { color: T.textDim, fontSize: 13, marginTop: 20 },
});
