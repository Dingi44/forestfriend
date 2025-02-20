import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, Alert, Animated, ImageBackground } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const QUESTIONS = [
    { id: '1', question: 'Which tree species absorbs the most CO₂?', options: ['Oak', 'Sequoia', 'Maple', 'Birch'], correctAnswer: 'Sequoia' },
    { id: '2', question: 'What percentage of the Earth’s surface is covered by forests?', options: ['10%', '31%', '45%', '60%'], correctAnswer: '31%' },
    { id: '3', question: 'Which gas do trees absorb from the atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Helium'], correctAnswer: 'Carbon Dioxide' },
    { id: '4', question: 'Which part of the tree conducts photosynthesis?', options: ['Roots', 'Leaves', 'Bark', 'Branches'], correctAnswer: 'Leaves' },
    { id: '5', question: 'Which country has the largest forest area?', options: ['Canada', 'Russia', 'Brazil', 'USA'], correctAnswer: 'Russia' },
    { id: '6', question: 'What is the main cause of deforestation globally?', options: ['Urbanization', 'Agriculture', 'Logging', 'Wildfires'], correctAnswer: 'Agriculture' },
    { id: '7', question: 'How many years does it take for a plastic bottle to decompose?', options: ['10 years', '50 years', '450 years', '1000 years'], correctAnswer: '450 years' },
    { id: '8', question: 'Which energy source is the most eco-friendly?', options: ['Coal', 'Nuclear', 'Solar', 'Oil'], correctAnswer: 'Solar' },
    { id: '9', question: 'Which animal is most affected by deforestation?', options: ['Pandas', 'Tigers', 'Orangutans', 'Polar Bears'], correctAnswer: 'Orangutans' },
    { id: '10', question: 'What is the largest rainforest in the world?', options: ['Amazon', 'Congo', 'Sundarbans', 'Daintree'], correctAnswer: 'Amazon' },
    { id: '11', question: 'Which greenhouse gas is the most abundant?', options: ['Methane', 'Carbon Dioxide', 'Ozone', 'Water Vapor'], correctAnswer: 'Water Vapor' },
    { id: '12', question: 'Which country leads in renewable energy production?', options: ['Germany', 'USA', 'China', 'India'], correctAnswer: 'China' },
    { id: '13', question: 'What is the term for planting trees to restore forests?', options: ['Deforestation', 'Afforestation', 'Reforestation', 'Desertification'], correctAnswer: 'Reforestation' },
    { id: '14', question: 'Which ocean is the largest carbon sink?', options: ['Atlantic', 'Pacific', 'Indian', 'Arctic'], correctAnswer: 'Pacific' },
    { id: '15', question: 'Which of the following is a renewable resource?', options: ['Coal', 'Wind', 'Oil', 'Natural Gas'], correctAnswer: 'Wind' },
];

export default function EcoQuizScreen() {
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [score, setScore] = useState(0);
    const [quizCompleted, setQuizCompleted] = useState(false);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    const router = useRouter();
    const currentQuestion = QUESTIONS[currentQuestionIndex];

    useEffect(() => {
        fadeIn();
    }, [currentQuestionIndex]);

    const handleAnswer = (selectedOption) => {
        if (selectedOption === currentQuestion.correctAnswer) {
            setScore((prevScore) => prevScore + 1);
        }

        if (currentQuestionIndex + 1 < QUESTIONS.length) {
            setCurrentQuestionIndex((prevIndex) => prevIndex + 1);
        } else {
            setQuizCompleted(true);
            Alert.alert(
                "Quiz Completed 🎉",
                `You scored ${score + (selectedOption === currentQuestion.correctAnswer ? 1 : 0)} out of ${QUESTIONS.length}!`,
                [{ text: "OK" }]
            );
        }
    };

    const fadeIn = () => {
        fadeAnim.setValue(0);
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
        }).start();
    };

    const restartQuiz = () => {
        setCurrentQuestionIndex(0);
        setScore(0);
        setQuizCompleted(false);
        fadeIn();
    };

    return (
        <ImageBackground
            source={require('../assets/images/background.png')} // ✅ Use your uploaded background image
            style={styles.background}
        >
            <View style={styles.container}>
                {/* ✅ Back Button */}
                <TouchableOpacity style={styles.backButton} onPress={() => router.push('/home')}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                    <Text style={styles.backButtonText}>Back to Home</Text>
                </TouchableOpacity>

                <Text style={styles.title}>🌿 Eco Quiz</Text>

                {!quizCompleted ? (
                    <Animated.View style={{ opacity: fadeAnim, width: '100%' }}>
                        <Text style={styles.question}>
                            {currentQuestionIndex + 1}. {currentQuestion.question}
                        </Text>

                        <FlatList
                            data={currentQuestion.options}
                            keyExtractor={(item) => item}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.optionButton}
                                    onPress={() => handleAnswer(item)}
                                >
                                    <Text style={styles.optionText}>{item}</Text>
                                </TouchableOpacity>
                            )}
                        />

                        <Text style={styles.progress}>
                            Question {currentQuestionIndex + 1} of {QUESTIONS.length}
                        </Text>
                    </Animated.View>
                ) : (
                    <View style={styles.results}>
                        <Text style={styles.score}>🎉 Final Score: {score} / {QUESTIONS.length}</Text>
                        <TouchableOpacity style={styles.restartButton} onPress={restartQuiz}>
                            <Text style={styles.restartText}>Retry Quiz 🔄</Text>
                        </TouchableOpacity>
                    </View>
                )}
            </View>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    background: {
        flex: 1,
        resizeMode: 'cover',
        justifyContent: 'center',
    },
    container: { flex: 1, padding: 20, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.4)' },
    title: { marginTop: 60, fontSize: 32, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 20 },
    question: { fontSize: 22, color: '#fff', marginBottom: 15, textAlign: 'center', fontWeight: '600' },

    optionButton: {
        backgroundColor: '#6FCF8C',
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderRadius: 10,
        marginVertical: 8,
        width: '100%',
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowOffset: { width: 0, height: 3 },
        shadowRadius: 4,
    },
    optionText: { color: '#fff', fontSize: 18, textAlign: 'center', fontWeight: '500' },

    progress: { marginTop: 20, fontSize: 16, color: '#D4EDDA', textAlign: 'center' },

    results: { alignItems: 'center', justifyContent: 'center', marginTop: 50 },
    score: { fontSize: 28, color: '#fff', fontWeight: 'bold', marginBottom: 20 },
    restartButton: {
        backgroundColor: '#F2994A',
        paddingVertical: 14,
        paddingHorizontal: 25,
        borderRadius: 10,
    },
    restartText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

    backButton: {
        position: 'absolute',
        top: 50,
        left: 20,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(0,0,0,0.5)',
        padding: 10,
        borderRadius: 8,
        zIndex: 10,
    },
    backButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
        marginLeft: 8,
    },
});
