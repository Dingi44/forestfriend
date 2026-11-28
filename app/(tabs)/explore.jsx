import { useRouter } from 'expo-router';
import { StyleSheet, Text, View, Image, FlatList, ImageBackground, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { EXPLORE_ITEMS } from '@/constants/ExploreItems';
import EXPLORE_IMAGES from '@/constants/ExploreImages';
import treeSplashImg from "../../assets/images/background.png";
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export default function ExploreScreen() {
    const router = useRouter();
    const insets = useSafeAreaInsets();

    return (
        <View style={styles.container}>
            <ImageBackground source={treeSplashImg} resizeMode="cover" style={styles.bgimage}>
                
                <LinearGradient colors={['rgba(0,0,0,0.7)', 'transparent']} style={styles.overlay} />

                
                <Text style={[styles.title, { marginTop: insets.top + 16 }]}>Explore Trees</Text>

                
                <FlatList
                    data={EXPLORE_ITEMS}
                    keyExtractor={(item) => item.id.toString()}
                    ItemSeparatorComponent={<View style={styles.separator} />}
                    ListEmptyComponent={<Text style={styles.emptyMessage}>No trees to explore yet.</Text>}
                    renderItem={({ item }) => (
                        <TouchableOpacity 
                            onPress={() => {
                                const treeData = {
                                    id: item.id,
                                    title: item.title,
                                    description: item.description,
                                    location: item.location || "Unknown",
                                    level: item.level || "1",
                                    date: item.date || "No Date"
                                };
                                console.log("Navigating with:", treeData); 
                                router.push(`/tree-details?tree=${encodeURIComponent(JSON.stringify(treeData))}`);
                            }}
                        >
                            <View style={styles.itemContainer}>
                                <Image source={EXPLORE_IMAGES[item.id - 1]} style={styles.image} />
                                <View style={styles.textContainer}>
                                    <Text style={styles.itemTitle}>{item.title}</Text>
                                    <Text style={styles.description}>{item.description}</Text>
                                </View>
                            </View>
                        </TouchableOpacity>
                    )}
                />
            </ImageBackground>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#2E4B2D' },

    bgimage: { flex: 1, width: '100%', height: '100%', resizeMode: 'cover', justifyContent: 'center' },

    overlay: {
        position: 'absolute',
        width: '100%',
        height: '100%',
    },

    title: { 
        fontSize: 42, 
        fontWeight: 'bold', 
        color: '#fff', 
        textAlign: 'center', 
        marginVertical: 30, 
        textShadowColor: 'rgba(0, 0, 0, 0.7)', 
        textShadowOffset: { width: 1, height: 1 }, 
        textShadowRadius: 5 
    },

    itemContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.1)',
        borderRadius: 15,
        marginVertical: 10,
        marginHorizontal: 15,
        padding: 10,
        overflow: 'hidden',
        elevation: 3, // Adds a subtle shadow on Android
        shadowColor: '#000',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },

    image: { 
        width: 100, 
        height: 100, 
        borderRadius: 10, 
        marginRight: 15 
    },

    textContainer: {
        flex: 1,
    },

    itemTitle: { 
        fontSize: 22, 
        fontWeight: 'bold', 
        color: '#fff', 
        textAlign: 'left' 
    },

    description: { 
        fontSize: 16, 
        color: '#D4EDDA', 
        textAlign: 'left', 
        marginTop: 5 
    },

    separator: { 
        height: 1, 
        backgroundColor: 'rgba(255,255,255,0.2)', 
        width: '90%', 
        alignSelf: 'center' 
    },

    emptyMessage: { 
        fontSize: 20, 
        color: '#fff', 
        textAlign: 'center', 
        marginTop: 50 
    },
});

