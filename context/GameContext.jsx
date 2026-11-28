import React, { createContext, useContext, useEffect, useMemo, useState, useCallback, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'forestfriend:game:v1';

// XP needed to reach each tree stage. Index = stage. Icons are MaterialCommunityIcons.
export const TREE_STAGES = [
  { xp: 0, name: 'Seed', icon: 'seed-outline' },
  { xp: 100, name: 'Sprout', icon: 'sprout-outline' },
  { xp: 300, name: 'Sapling', icon: 'sprout' },
  { xp: 700, name: 'Young Tree', icon: 'tree-outline' },
  { xp: 1500, name: 'Big Tree', icon: 'tree' },
  { xp: 3000, name: 'Ancient Giant', icon: 'pine-tree' },
];

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const yesterdayKey = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return todayKey(d);
};

const DEFAULT_STATE = {
  username: 'You',
  xp: 0,
  leaves: 0, // currency earned from verified quests; spent on exotic plants
  streak: 0,
  lastActiveDay: null,
  proofs: [], // { id, questId, title, xp, type, detail, photoUri?, date, at }
  isPro: false,
  quiz: { best: 0, history: [] }, // history: { score, correct, at }
  garden: [], // { id, plantId, growth (0-100), plantedAt, lastWatered }
  treeStyle: 'oak', // id from TREE_STYLES
};

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [state, setState] = useState(DEFAULT_STATE);
  const [loaded, setLoaded] = useState(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) setState({ ...DEFAULT_STATE, ...JSON.parse(raw) });
      } catch (e) {
        console.warn('Could not load saved progress', e);
      }
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch((e) =>
      console.warn('Could not save progress', e)
    );
  }, [state, loaded]);

  // Award XP for a verified activity. Returns false if already claimed today.
  const completeQuest = useCallback((quest, proof) => {
    const today = todayKey();
    const hasClaimed = (st) => st.proofs.some((p) => p.questId === quest.id && p.date === today);
    if (hasClaimed(stateRef.current)) return false;
    setState((s) => {
      if (hasClaimed(s)) return s;
      const streak =
        s.lastActiveDay === today ? s.streak : s.lastActiveDay === yesterdayKey() ? s.streak + 1 : 1;
      return {
        ...s,
        xp: s.xp + quest.xp,
        leaves: s.leaves + quest.leaves,
        streak,
        lastActiveDay: today,
        proofs: [
          {
            id: `${Date.now()}`,
            questId: quest.id,
            title: quest.title,
            icon: quest.icon,
            xp: quest.xp,
            type: quest.proof,
            date: today,
            at: new Date().toISOString(),
            ...proof,
          },
          ...s.proofs,
        ].slice(0, 100),
      };
    });
    return true;
  }, []);

  const isQuestDoneToday = useCallback(
    (questId) => state.proofs.some((p) => p.questId === questId && p.date === todayKey()),
    [state.proofs]
  );

  const recordQuiz = useCallback((score, correct) => {
    setState((s) => {
      const today = todayKey();
      // Quiz XP only counts once per day so it can't be farmed
      const firstToday = !s.quiz.history.some((h) => h.at.startsWith(today));
      const bonusXp = firstToday ? Math.round(score / 20) : 0;
      return {
        ...s,
        xp: s.xp + bonusXp,
        quiz: {
          best: Math.max(s.quiz.best, score),
          history: [{ score, correct, at: new Date().toISOString() }, ...s.quiz.history].slice(0, 30),
        },
      };
    });
  }, []);

  const setPro = useCallback((isPro) => setState((s) => ({ ...s, isPro })), []);
  const setUsername = useCallback((username) => setState((s) => ({ ...s, username })), []);
  const setTreeStyle = useCallback((treeStyle) => setState((s) => ({ ...s, treeStyle })), []);

  const plantExotic = useCallback((plant) => {
    const cur = stateRef.current;
    if (!cur.isPro || cur.leaves < plant.cost) return false;
    setState((s) => {
      if (!s.isPro || s.leaves < plant.cost) return s;
      return {
        ...s,
        leaves: s.leaves - plant.cost,
        garden: [
          ...s.garden,
          { id: `${Date.now()}`, plantId: plant.id, growth: 0, plantedAt: new Date().toISOString(), lastWatered: null },
        ],
      };
    });
    return true;
  }, []);

  // Watering costs leaves, can be done once per day per plant
  const waterPlant = useCallback((gardenId, plant) => {
    const today = todayKey();
    const cur = stateRef.current;
    const current = cur.garden.find((g) => g.id === gardenId);
    if (!current) return 'missing';
    if (current.lastWatered === today) return 'already';
    if (current.growth >= 100) return 'grown';
    if (cur.leaves < plant.waterCost) return 'broke';
    setState((s) => {
      const item = s.garden.find((g) => g.id === gardenId);
      if (!item || item.lastWatered === today || s.leaves < plant.waterCost) return s;
      return {
        ...s,
        leaves: s.leaves - plant.waterCost,
        garden: s.garden.map((g) =>
          g.id === gardenId ? { ...g, growth: Math.min(100, g.growth + plant.growthPerWater), lastWatered: today } : g
        ),
      };
    });
    return 'ok';
  }, []);

  const stageIndex = TREE_STAGES.reduce((acc, st, i) => (state.xp >= st.xp ? i : acc), 0);
  const stage = TREE_STAGES[stageIndex];
  const nextStage = TREE_STAGES[stageIndex + 1] || null;
  const stageProgress = nextStage ? (state.xp - stage.xp) / (nextStage.xp - stage.xp) : 1;
  // Streak only counts if you were active today or yesterday
  const liveStreak =
    state.lastActiveDay === todayKey() || state.lastActiveDay === yesterdayKey() ? state.streak : 0;

  const value = useMemo(
    () => ({
      ...state,
      loaded,
      streak: liveStreak,
      stageIndex,
      stage,
      nextStage,
      stageProgress,
      completeQuest,
      isQuestDoneToday,
      recordQuiz,
      setPro,
      setUsername,
      setTreeStyle,
      plantExotic,
      waterPlant,
    }),
    [state, loaded, liveStreak, stageIndex, stage, nextStage, stageProgress, completeQuest, isQuestDoneToday, recordQuiz, setPro, setUsername, setTreeStyle, plantExotic, waterPlant]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export const useGame = () => {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside <GameProvider>');
  return ctx;
};
