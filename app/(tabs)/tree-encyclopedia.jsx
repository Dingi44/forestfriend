import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, FlatList, Image, TouchableOpacity, Animated, ImageBackground } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

const TREE_DATA = [
    { id: '1', name: 'Oak', habitat: 'Temperate forests', co2Absorption: '21 kg/year', description: 'Oaks are strong, long-living trees known for their hardwood and acorns. They provide habitat and food for various wildlife species.', image: require('../../assets/images/oak.jpg') },
    { id: '2', name: 'Pine', habitat: 'Coniferous forests', co2Absorption: '24 kg/year', description: 'Pine trees are evergreen conifers that thrive in cold climates. They produce needles and cones, and are often used for timber and paper.', image: require('../../assets/images/pine.jpg') },
    { id: '3', name: 'Maple', habitat: 'Temperate forests', co2Absorption: '20 kg/year', description: 'Maples are known for their beautiful autumn foliage and for producing maple syrup from their sap.', image: require('../../assets/images/maple.jpg') },
    { id: '4', name: 'Bamboo', habitat: 'Tropical forests', co2Absorption: '12 kg/year', description: 'Bamboo is a fast-growing grass that acts as a great carbon sink. It’s widely used in construction, textiles, and as food (bamboo shoots).', image: require('../../assets/images/bamboo.jpg') },
    { id: '5', name: 'Baobab', habitat: 'African savannas', co2Absorption: '25 kg/year', description: 'The Baobab is called the "Tree of Life" due to its massive trunk that stores water. It produces nutrient-rich fruit and offers shade in arid regions.', image: require('../../assets/images/baobab.jpg') },
    { id: '6', name: 'Cherry Blossom', habitat: 'East Asia', co2Absorption: '15 kg/year', description: 'Famous for their delicate pink flowers, cherry blossoms are a symbol of renewal and the fleeting nature of life in Japanese culture.', image: require('../../assets/images/cherry-blossom.jpg') },
    { id: '7', name: 'Sequoia', habitat: 'California forests', co2Absorption: '50 kg/year', description: 'Sequoias are among the tallest and oldest trees on Earth, known for their massive size and longevity, living up to 3,000 years.', image: require('../../assets/images/sequoia.jpg') },
    { id: '8', name: 'Birch', habitat: 'Northern forests', co2Absorption: '18 kg/year', description: 'Birches are known for their striking white bark and delicate leaves. They are pioneer species, helping forests regenerate after fires.', image: require('../../assets/images/birch.jpg') },
    { id: '9', name: 'Cedar', habitat: 'Mountain regions', co2Absorption: '22 kg/year', description: 'Cedars are aromatic evergreens valued for their decay-resistant wood. They symbolize strength and protection in many cultures.', image: require('../../assets/images/cedar.jpg') },
    { id: '10', name: 'Redwood', habitat: 'California coastal forests', co2Absorption: '55 kg/year', description: 'Redwoods are the tallest trees on Earth, reaching heights over 100 meters. They play a vital role in carbon sequestration.', image: require('../../assets/images/redwood.jpg') },
];

export default function TreeEncyclopediaScreen() {
    const [searchQuery, setSearchQuery] = useState('');
    const fadeAnim = useRef(new Animated.Value(0)).current;
    const router = useRouter();

    useEffect(() => {
        fadeIn();
    }, []);

    const fadeIn = () => {
        Animated.timing(fadeAnim, {
            toValue: 1,
            duration: 500,
            useNativeDriver: true,
        }).start();
    };

    const filteredTrees = TREE_DATA.filter(tree =>
        tree.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderTreeItem = ({ item }) => (
        <Animated.View style={[styles.card, { opacity: fadeAnim }]}>
            <View style={styles.imageWrapper}>
                <Image source={item.image} style={styles.image} />
                <LinearGradient colors={['transparent', 'rgba(0,0,0,0.6)']} style={styles.gradient} />
                <Text style={styles.treeName}>{item.name}</Text>
            </View>

            <View style={styles.detailsWrapper}>
                <Text style={styles.details}>🌍 Habitat: {item.habitat}</Text>
                <Text style={styles.details}>💨 CO₂ Absorption: {item.co2Absorption}</Text>
                <Text style={styles.description}>{item.description}</Text>
            </View>
        </Animated.View>
    );

    return (
        <ImageBackground source={require('../../assets/images/background.png')} style={styles.background}>
            <View style={styles.container}>
                {/* ✅ Back Button */}
                <TouchableOpacity style={styles.backButton} onPress={() => router.push('/home')}>
                    <Ionicons name="arrow-back" size={24} color="#fff" />
                    <Text style={styles.backButtonText}>Back to Home</Text>
                </TouchableOpacity>

                <Text style={styles.title}>🌳 Tree Encyclopedia</Text>

                <TextInput
                    style={styles.searchBar}
                    placeholder="Search Trees..."
                    placeholderTextColor="#aaa"
                    value={searchQuery}
                    onChangeText={setSearchQuery}
                />

                <FlatList
                    data={filteredTrees}
                    renderItem={renderTreeItem}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.list}
                />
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
    container: {
        flex: 1,
        padding: 10,
        backgroundColor: 'rgba(0,0,0,0.4)',
    },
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
    title: {
        marginTop: 100,
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 10,
    },
    searchBar: {
        backgroundColor: '#fff',
        borderRadius: 25,
        paddingHorizontal: 20,
        paddingVertical: 12,
        marginBottom: 15,
        fontSize: 16,
    },
    list: { paddingBottom: 20 },
    card: {
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 15,
        overflow: 'hidden',
        marginBottom: 20,
        shadowColor: '#000',
        shadowOpacity: 0.3,
        shadowOffset: { width: 0, height: 4 },
        shadowRadius: 6,
        elevation: 5,
    },
    imageWrapper: {
        position: 'relative',
        width: '100%',
        height: 180,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    gradient: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        height: '50%',
    },
    treeName: {
        position: 'absolute',
        bottom: 10,
        left: 15,
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    detailsWrapper: {
        padding: 15,
    },
    details: {
        fontSize: 16,
        color: '#D4EDDA',
        marginBottom: 5,
    },
    description: {
        fontWeight: 'bold',
        fontSize: 14,
        color: '#E0E0E0',
        marginTop: 8,
        lineHeight: 20,
    },
});
