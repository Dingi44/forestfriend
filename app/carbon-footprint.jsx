import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ImageBackground, ScrollView, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function CarbonFootprintScreen() {
    const [carKmPerWeek, setCarKmPerWeek] = useState('');
    const [electricityPerMonth, setElectricityPerMonth] = useState('');
    const [meatMealsPerWeek, setMeatMealsPerWeek] = useState('');
    const [totalCO2, setTotalCO2] = useState(0);
    const [treesNeeded, setTreesNeeded] = useState(0);
    const [progress] = useState(new Animated.Value(0));

    const router = useRouter();

    const CAR_CO2_PER_KM = 0.192;
    const ELECTRICITY_CO2_PER_KWH = 0.475;
    const MEAT_CO2_PER_MEAL = 2.5;
    const CO2_OFFSET_PER_TREE = 21;

    const calculateFootprint = () => {
        const carCO2 = parseFloat(carKmPerWeek) * CAR_CO2_PER_KM * 52 || 0;
        const electricityCO2 = parseFloat(electricityPerMonth) * ELECTRICITY_CO2_PER_KWH * 12 || 0;
        const meatCO2 = parseFloat(meatMealsPerWeek) * MEAT_CO2_PER_MEAL * 52 || 0;

        const total = carCO2 + electricityCO2 + meatCO2;
        const trees = Math.ceil(total / CO2_OFFSET_PER_TREE);

        setTotalCO2(total.toFixed(2));
        setTreesNeeded(trees);

        Animated.timing(progress, {
            toValue: Math.min(total / 1000, 1), // Cap at 1000kg for progress
            duration: 1000,
            useNativeDriver: false,
        }).start();
    };

    const progressBarWidth = progress.interpolate({
        inputRange: [0, 1],
        outputRange: ['0%', '100%'],
    });

    return (
        <View style={styles.container}>
            <ImageBackground source={require('../assets/images/background.png')} style={styles.bgimage}>
                <LinearGradient colors={['rgba(0,0,0,0.6)', 'transparent']} style={styles.overlay} />

                {/* ✅ Back Button */}
                <TouchableOpacity style={styles.backButton} onPress={() => router.push('/home')}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                    <Text style={styles.backButtonText}>Back to Home</Text>
                </TouchableOpacity>

                <ScrollView contentContainerStyle={styles.content}>
                    <Text style={styles.title}>🌍 Carbon Footprint Tracker</Text>
                    <Text style={styles.subtitle}>Calculate your CO₂ impact and offset it with trees! 🌳</Text>

                    {/* 🚗 Input Fields */}
                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>🚗 Kilometers driven per week:</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            placeholder="e.g., 100"
                            placeholderTextColor="#aaa"
                            value={carKmPerWeek}
                            onChangeText={setCarKmPerWeek}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>💡 Electricity used per month (kWh):</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            placeholder="e.g., 300"
                            placeholderTextColor="#aaa"
                            value={electricityPerMonth}
                            onChangeText={setElectricityPerMonth}
                        />
                    </View>

                    <View style={styles.inputGroup}>
                        <Text style={styles.label}>🥩 Meat-based meals per week:</Text>
                        <TextInput
                            style={styles.input}
                            keyboardType="numeric"
                            placeholder="e.g., 7"
                            placeholderTextColor="#aaa"
                            value={meatMealsPerWeek}
                            onChangeText={setMeatMealsPerWeek}
                        />
                    </View>

                    {/* 🧮 Calculate Button */}
                    <TouchableOpacity style={styles.button} onPress={calculateFootprint}>
                        <Text style={styles.buttonText}>Calculate Footprint</Text>
                    </TouchableOpacity>

                    {/* 📊 Results */}
                    {totalCO2 > 0 && (
                        <View style={styles.results}>
                            <Text style={styles.resultText}>💨 Annual CO₂ Footprint: {totalCO2} kg</Text>
                            <Text style={styles.resultText}>🌳 Trees Needed: {treesNeeded}</Text>

                            <View style={styles.progressBar}>
                                <Animated.View style={[styles.progressFill, { width: progressBarWidth }]} />
                            </View>
                            <Text style={styles.progressLabel}>CO₂ Offset Progress</Text>
                        </View>
                    )}
                </ScrollView>
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#2E4B2D' },
    bgimage: { flex: 1, width: '100%', height: '100%', resizeMode: 'cover' },
    overlay: { position: 'absolute', width: '100%', height: '100%' },
    content: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: 20 },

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

    title: { marginTop: 150, fontSize: 28, fontWeight: 'bold', color: '#fff', textAlign: 'center', marginBottom: 10 },
    subtitle: { fontSize: 16, color: '#D4EDDA', textAlign: 'center', marginBottom: 20 },

    inputGroup: { width: '100%', marginBottom: 15 },
    label: { fontSize: 16, color: '#fff', marginBottom: 5 },
    input: {
        width: '100%',
        height: 50,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 10,
        paddingHorizontal: 15,
        color: '#fff',
        fontSize: 16,
        shadowColor: '#000',
        shadowOpacity: 0.2,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 4,
    },

    button: {
        backgroundColor: '#6FCF8C',
        paddingVertical: 14,
        paddingHorizontal: 30,
        borderRadius: 12,
        marginTop: 20,
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowOffset: { width: 0, height: 3 },
        shadowRadius: 5,
    },
    buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold', textAlign: 'center' },

    results: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        padding: 20,
        borderRadius: 12,
        marginTop: 30,
        width: '100%',
        alignItems: 'center',
    },
    resultText: { color: '#fff', fontSize: 18, marginBottom: 10 },

    progressBar: {
        width: '100%',
        height: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 10,
        overflow: 'hidden',
        marginTop: 15,
    },
    progressFill: {
        height: '100%',
        backgroundColor: '#6FCF8C',
    },
    progressLabel: { color: '#D4EDDA', fontSize: 14, marginTop: 8 },
});
