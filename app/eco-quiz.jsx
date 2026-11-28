import React, { useState, useEffect, useRef, useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, ScrollView, Easing } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { QUESTIONS, RIVALS, TIERS, tierFor } from '@/constants/QuizQuestions';
import { useGame } from '@/context/GameContext';
import { T } from '@/constants/Theme';
import BackButton, { useContentTop } from '@/components/BackButton';

const ROUND_SIZE = 10;
const TIME_PER_Q = 15; // seconds
const BASE_POINTS = 500;
const SPEED_POINTS = 500; // max extra for instant answers

const shuffle = (arr) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
};

const multiplierFor = (combo) => (combo >= 5 ? 2 : combo >= 3 ? 1.5 : 1);

const buildLeaderboard = (best, username) =>
    [...RIVALS, { name: username === 'You' ? 'You' : `${username} (you)`, country: '', score: best, me: true }]
        .sort((a, b) => b.score - a.score);

/* ---------------- Lobby ---------------- */
function Lobby({ best, username, onPlay }) {
    const contentTop = useContentTop();
    const board = buildLeaderboard(best, username);
    const myRank = board.findIndex((r) => r.me) + 1;
    const tier = tierFor(best);
    const nextTier = TIERS.find((t) => t.min > best);
    const target = board[myRank - 2]; // person just above you

    return (
        <ScrollView contentContainerStyle={[styles.lobby, { paddingTop: contentTop }]}>
            <Text style={styles.kicker}>WEEKLY LEAGUE</Text>
            <Text style={styles.title}>Eco Quiz Arena</Text>

            <LinearGradient colors={[tier.color, '#1C3324']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tierCard}>
                <MaterialCommunityIcons name={tier.icon} size={48} color="#fff" style={styles.tierIcon} />
                <View style={{ flex: 1 }}>
                    <Text style={styles.tierName}>{tier.name} League</Text>
                    <Text style={styles.tierSub}>Best: {best.toLocaleString()} pts · Rank #{myRank}</Text>
                    {nextTier && <Text style={styles.tierSub}>{(nextTier.min - best).toLocaleString()} pts to {nextTier.name}</Text>}
                </View>
            </LinearGradient>

            {target && (
                <View style={styles.targetCard}>
                    <Text style={styles.targetText}>Next target: beat {target.name} ({target.score.toLocaleString()} pts)</Text>
                </View>
            )}

            <View style={styles.rules}>
                <Text style={styles.rule}>⏱️ {TIME_PER_Q}s per question. Faster answers score more</Text>
                <Text style={styles.rule}>3 correct in a row = 1.5x points · 5 in a row = 2x</Text>
                <Text style={styles.rule}>Your first match each day gives your tree bonus XP</Text>
            </View>

            <TouchableOpacity onPress={onPlay} style={{ borderRadius: 20, overflow: 'hidden', marginTop: 6 }}>
                <LinearGradient colors={[T.lime, '#5EDC6A']} style={styles.playBtn}>
                    <Text style={styles.playText}>PLAY RANKED</Text>
                </LinearGradient>
            </TouchableOpacity>

            <Text style={styles.sectionTitle}>Leaderboard</Text>
            {board.map((r, i) => (
                <View key={r.name} style={[styles.lbRow, r.me && styles.lbMe]}>
                    <Text style={[styles.lbRank, i < 3 && { color: [T.gold, '#D9D9D9', '#E0A06A'][i] }]}>
                        #{i + 1}
                    </Text>
                    <Text style={styles.lbName}>{r.name}{r.country ? <Text style={styles.lbCountry}>  {r.country}</Text> : null}</Text>
                    <Text style={styles.lbScore}>{r.score.toLocaleString()}</Text>
                </View>
            ))}
        </ScrollView>
    );
}

/* ---------------- Countdown ---------------- */
function Countdown({ onDone }) {
    const [n, setN] = useState(3);
    const scale = useRef(new Animated.Value(0)).current;
    useEffect(() => {
        scale.setValue(0.3);
        Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: true }).start();
        Haptics.impactAsync(n === 0 ? Haptics.ImpactFeedbackStyle.Heavy : Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        const t = setTimeout(() => (n === 0 ? onDone() : setN(n - 1)), n === 0 ? 600 : 800);
        return () => clearTimeout(t);
    }, [n]);
    return (
        <View style={styles.center}>
            <Animated.Text style={[styles.countdown, { transform: [{ scale }] }]}>{n === 0 ? 'GO!' : n}</Animated.Text>
        </View>
    );
}

/* ---------------- Match ---------------- */
function Match({ rival, onFinish }) {
    const contentTop = useContentTop();
    const questions = useMemo(
        () => shuffle(QUESTIONS).slice(0, ROUND_SIZE).map((q) => ({ ...q, options: shuffle(q.options) })),
        []
    );
    // Rival's simulated per-question scores, adding up to roughly their league score
    const rivalSteps = useMemo(() => questions.map(() => Math.round((rival.score / ROUND_SIZE) * (0.6 + Math.random() * 0.8))), [questions, rival]);
    const [idx, setIdx] = useState(0);
    const [score, setScore] = useState(0);
    const [combo, setCombo] = useState(0);
    const [correct, setCorrect] = useState(0);
    const [picked, setPicked] = useState(null);
    const [timeLeft, setTimeLeft] = useState(TIME_PER_Q);
    const [popup, setPopup] = useState(null);
    const timerAnim = useRef(new Animated.Value(1)).current;
    const popAnim = useRef(new Animated.Value(0)).current;
    const startedAt = useRef(Date.now());
    const scoreRef = useRef(0);
    const correctRef = useRef(0);
    const nextTimer = useRef(null);

    useEffect(() => () => clearTimeout(nextTimer.current), []);

    const q = questions[idx];
    const rivalScore = rivalSteps.slice(0, picked ? idx + 1 : idx).reduce((a, b) => a + b, 0);

    useEffect(() => {
        startedAt.current = Date.now();
        setTimeLeft(TIME_PER_Q);
        timerAnim.setValue(1);
        const anim = Animated.timing(timerAnim, { toValue: 0, duration: TIME_PER_Q * 1000, easing: Easing.linear, useNativeDriver: false });
        anim.start();
        const t = setInterval(() => {
            const left = Math.max(0, TIME_PER_Q - (Date.now() - startedAt.current) / 1000);
            setTimeLeft(left);
            if (left <= 0) clearInterval(t);
        }, 100);
        return () => { clearInterval(t); anim.stop(); };
    }, [idx]);

    useEffect(() => {
        if (timeLeft <= 0 && !picked) answer('__timeout__');
    }, [timeLeft]);

    const answer = (opt) => {
        if (picked) return;
        timerAnim.stopAnimation();
        setPicked(opt);
        const isRight = opt === q.correctAnswer;
        let gained = 0;
        if (isRight) {
            const elapsed = (Date.now() - startedAt.current) / 1000;
            const speed = Math.max(0, 1 - elapsed / TIME_PER_Q);
            const newCombo = combo + 1;
            gained = Math.round((BASE_POINTS + SPEED_POINTS * speed) * multiplierFor(newCombo));
            setCombo(newCombo);
            correctRef.current += 1;
            setCorrect(correctRef.current);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        } else {
            setCombo(0);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
        }
        scoreRef.current += gained;
        setScore(scoreRef.current);
        setPopup(isRight ? `+${gained}` : opt === '__timeout__' ? "Time's up" : 'Wrong');
        popAnim.setValue(0);
        Animated.timing(popAnim, { toValue: 1, duration: 900, useNativeDriver: true }).start();

        nextTimer.current = setTimeout(() => {
            if (idx + 1 >= questions.length) {
                onFinish({ score: scoreRef.current, correct: correctRef.current, total: questions.length, rivalScore: rivalSteps.reduce((a, b) => a + b, 0) });
            } else {
                setPicked(null);
                setPopup(null);
                setIdx(idx + 1);
            }
        }, 1200);
    };

    const mult = multiplierFor(combo);
    const lead = score - rivalScore;
    const totalBoth = Math.max(1, score + rivalScore);

    return (
        <View style={[styles.match, { paddingTop: contentTop }]}>
            {/* Head to head */}
            <View style={styles.h2h}>
                <View style={{ flex: 1 }}>
                    <Text style={styles.h2hName}>You</Text>
                    <Text style={styles.h2hScore}>{score.toLocaleString()}</Text>
                </View>
                <Text style={styles.vs}>VS</Text>
                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                    <Text style={styles.h2hName}>{rival.name}</Text>
                    <Text style={[styles.h2hScore, { color: T.pink }]}>{rivalScore.toLocaleString()}</Text>
                </View>
            </View>
            <View style={styles.tug}>
                <View style={{ flex: score || (rivalScore ? 0 : 1), backgroundColor: T.lime }} />
                <View style={{ flex: rivalScore || (score ? 0 : 1), backgroundColor: T.pink }} />
            </View>
            <Text style={styles.leadText}>
                {score === 0 && rivalScore === 0 ? 'Fight!' : lead >= 0 ? `You're ahead by ${lead.toLocaleString()}` : `${rival.name} leads by ${(-lead).toLocaleString()}`}
            </Text>

            {/* Progress + combo */}
            <View style={styles.metaRow}>
                <Text style={styles.metaText}>Q {idx + 1}/{questions.length}</Text>
                {combo >= 2 && <Text style={[styles.combo, mult > 1 && { color: T.gold }]}>{combo} streak{mult > 1 ? ` · ${mult}x` : ''}</Text>}
                <Text style={[styles.metaText, timeLeft < 5 && { color: T.red }]}>{Math.ceil(timeLeft)}s</Text>
            </View>
            <View style={styles.timerTrack}>
                <Animated.View style={[styles.timerFill, {
                    width: timerAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }),
                    backgroundColor: timerAnim.interpolate({ inputRange: [0, 0.33, 1], outputRange: [T.red, T.gold, T.lime] }),
                }]} />
            </View>

            <Text style={styles.question}>{q.question}</Text>

            {q.options.map((opt) => {
                const isAnswer = opt === q.correctAnswer;
                const showRight = picked && isAnswer;
                const showWrong = picked === opt && !isAnswer;
                return (
                    <TouchableOpacity
                        key={opt}
                        style={[styles.option, showRight && styles.optRight, showWrong && styles.optWrong]}
                        onPress={() => answer(opt)}
                        disabled={!!picked}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.optionText}>{opt}</Text>
                        {showRight && <Ionicons name="checkmark-circle" size={22} color="#0E1A12" />}
                        {showWrong && <Ionicons name="close-circle" size={22} color="#fff" />}
                    </TouchableOpacity>
                );
            })}

            {popup && (
                <Animated.Text style={[styles.popup, {
                    color: popup.startsWith('+') ? T.lime : T.red,
                    opacity: popAnim.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 1, 1, 0] }),
                    transform: [{ translateY: popAnim.interpolate({ inputRange: [0, 1], outputRange: [10, -40] }) }],
                }]}>{popup}</Animated.Text>
            )}
        </View>
    );
}

/* ---------------- Results ---------------- */
function Results({ result, prevBest, rival, username, onAgain, onLobby }) {
    const contentTop = useContentTop();
    const { score, correct, total, rivalScore } = result;
    const won = score > rivalScore;
    const newPB = score > prevBest;
    const board = buildLeaderboard(Math.max(prevBest, score), username);
    const rank = board.findIndex((r) => r.me) + 1;
    const tier = tierFor(Math.max(prevBest, score));
    const tierUp = tierFor(score).min > tierFor(prevBest).min;

    return (
        <ScrollView contentContainerStyle={[styles.lobby, { alignItems: 'center', paddingTop: contentTop }]}>
            <Ionicons name={won ? 'trophy' : 'refresh-circle'} size={72} color={won ? T.gold : T.textDim} />
            <Text style={styles.title}>{won ? 'VICTORY!' : 'So close!'}</Text>
            <Text style={styles.resultVs}>
                You {score.toLocaleString()} vs {rival.name} {rivalScore.toLocaleString()}
            </Text>

            <View style={styles.statsRow}>
                <View style={styles.stat}><Text style={styles.statVal}>{score.toLocaleString()}</Text><Text style={styles.statLbl}>points</Text></View>
                <View style={styles.stat}><Text style={styles.statVal}>{Math.round((correct / total) * 100)}%</Text><Text style={styles.statLbl}>accuracy</Text></View>
                <View style={styles.stat}><Text style={styles.statVal}>#{rank}</Text><Text style={styles.statLbl}>league rank</Text></View>
            </View>

            {newPB && <View style={styles.badge}><Text style={styles.badgeText}>NEW PERSONAL BEST</Text></View>}
            {tierUp && <View style={[styles.badge, { backgroundColor: tier.color }]}><Text style={[styles.badgeText, { color: '#0E1A12' }]}>PROMOTED TO {tier.name.toUpperCase()}!</Text></View>}

            <TouchableOpacity onPress={onAgain} style={{ borderRadius: 20, overflow: 'hidden', marginTop: 20, width: '100%' }}>
                <LinearGradient colors={[T.lime, '#5EDC6A']} style={styles.playBtn}>
                    <Text style={styles.playText}>REMATCH</Text>
                </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity onPress={onLobby} style={styles.secondaryBtn}>
                <Text style={styles.secondaryText}>Back to the arena</Text>
            </TouchableOpacity>
        </ScrollView>
    );
}

export default function EcoQuizScreen() {
    const { quiz, recordQuiz, username } = useGame();
    const [phase, setPhase] = useState('lobby'); // lobby | countdown | match | results
    const [result, setResult] = useState(null);
    const [prevBest, setPrevBest] = useState(0);
    const [matchKey, setMatchKey] = useState(0);

    const [rival, setRival] = useState(RIVALS[RIVALS.length - 1]);

    const start = () => {
        // Opponent: the player just above your best score (or #1 if you're on top)
        setRival([...RIVALS].reverse().find((r) => r.score > quiz.best) || RIVALS[0]);
        setPrevBest(quiz.best);
        setMatchKey((k) => k + 1);
        setPhase('countdown');
    };

    const finish = (r) => {
        setResult(r);
        recordQuiz(r.score, r.correct);
        setPhase('results');
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={['#13301C', T.bg, '#0A120D']} style={StyleSheet.absoluteFill} />
            <BackButton
                icon={phase === 'match' ? 'close' : 'chevron-back'}
                onPress={phase === 'match' ? () => setPhase('lobby') : undefined}
            />

            {phase === 'lobby' && <Lobby best={quiz.best} username={username} onPlay={start} />}
            {phase === 'countdown' && <Countdown onDone={() => setPhase('match')} />}
            {phase === 'match' && <Match key={matchKey} rival={rival} onFinish={finish} />}
            {phase === 'results' && result && (
                <Results result={result} prevBest={prevBest} rival={rival} username={username} onAgain={start} onLobby={() => setPhase('lobby')} />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: T.bg },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center' },

    lobby: { paddingHorizontal: 18, paddingBottom: 50 },
    kicker: { color: T.lime, fontWeight: '900', letterSpacing: 3, fontSize: 12 },
    title: { fontSize: 36, fontWeight: '900', color: T.text, marginBottom: 14 },
    tierCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 22, padding: 18 },
    tierIcon: { marginRight: 14 },
    tierName: { color: '#fff', fontSize: 22, fontWeight: '900' },
    tierSub: { color: '#EFFFF2', fontSize: 14, marginTop: 2, fontWeight: '600' },
    targetCard: { backgroundColor: 'rgba(255,107,154,0.15)', borderRadius: 14, padding: 12, marginTop: 10, borderWidth: 1, borderColor: 'rgba(255,107,154,0.4)' },
    targetText: { color: '#FFD3E1', fontWeight: '700' },
    rules: { backgroundColor: T.card, borderRadius: 16, padding: 14, marginVertical: 14 },
    rule: { color: T.textDim, fontSize: 14, marginVertical: 3 },
    playBtn: { paddingVertical: 18, alignItems: 'center' },
    playText: { color: '#0E1A12', fontSize: 20, fontWeight: '900', letterSpacing: 1 },
    sectionTitle: { color: T.text, fontSize: 20, fontWeight: '800', marginTop: 24, marginBottom: 10 },
    lbRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: T.card, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 14, marginBottom: 6 },
    lbMe: { borderWidth: 2, borderColor: T.lime, backgroundColor: 'rgba(182,255,92,0.1)' },
    lbRank: { width: 40, color: T.textDim, fontWeight: '900', fontSize: 16 },
    lbName: { flex: 1, color: T.text, fontWeight: '700', fontSize: 16 },
    lbCountry: { color: T.textDim, fontWeight: '600', fontSize: 12 },
    lbScore: { color: T.text, fontWeight: '900', fontSize: 16 },

    countdown: { fontSize: 120, fontWeight: '900', color: T.lime },

    match: { flex: 1, paddingHorizontal: 18 },
    h2h: { flexDirection: 'row', alignItems: 'center' },
    h2hName: { color: T.textDim, fontWeight: '700', fontSize: 14 },
    h2hScore: { color: T.lime, fontWeight: '900', fontSize: 26 },
    vs: { color: T.text, fontWeight: '900', fontSize: 18, marginHorizontal: 10 },
    tug: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 8, backgroundColor: T.card },
    leadText: { color: T.textDim, fontSize: 13, textAlign: 'center', marginTop: 6 },
    metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 18 },
    metaText: { color: T.text, fontWeight: '800', fontSize: 15 },
    combo: { color: T.pink, fontWeight: '900', fontSize: 15 },
    timerTrack: { height: 10, borderRadius: 5, backgroundColor: T.card, marginTop: 8, overflow: 'hidden' },
    timerFill: { height: '100%', borderRadius: 5 },
    question: { fontSize: 23, color: T.text, fontWeight: '800', marginVertical: 22, lineHeight: 30 },
    option: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        backgroundColor: T.card, borderWidth: 1, borderColor: T.cardBorder, paddingVertical: 16, paddingHorizontal: 18, borderRadius: 16, marginBottom: 10,
    },
    optRight: { backgroundColor: T.lime, borderColor: T.lime },
    optWrong: { backgroundColor: T.red, borderColor: T.red },
    optionText: { color: T.text, fontSize: 17, fontWeight: '700', flexShrink: 1 },
    popup: { position: 'absolute', alignSelf: 'center', top: '45%', fontSize: 44, fontWeight: '900' },

    resultVs: { color: T.textDim, fontSize: 16, marginTop: -6, textAlign: 'center' },
    statsRow: { flexDirection: 'row', gap: 10, marginTop: 20, width: '100%' },
    stat: { flex: 1, backgroundColor: T.card, borderRadius: 16, padding: 14, alignItems: 'center' },
    statVal: { color: T.text, fontSize: 22, fontWeight: '900' },
    statLbl: { color: T.textDim, fontSize: 12, marginTop: 2 },
    badge: { backgroundColor: 'rgba(255,209,102,0.18)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, marginTop: 14 },
    badgeText: { color: T.gold, fontWeight: '900' },
    secondaryBtn: { paddingVertical: 16, alignItems: 'center', width: '100%' },
    secondaryText: { color: T.textDim, fontWeight: '700', fontSize: 16 },
});
