import { View, Text, StyleSheet, ImageBackground, Pressable } from 'react-native';
import React from 'react';
import { Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import forestSplashImg from "../assets/images/login-screen.png";

const WelcomeScreen = () => {
  return (
    <View style={styles.container}>
      <ImageBackground source={forestSplashImg} resizeMode="cover" style={styles.image}>
        <View style={styles.overlay}>
          <Text style={styles.title}>🌿 Welcome to Forest Friend! 🌳</Text>
          <Text style={styles.subtitle}>
            🌍 Restoring Nature, One Tree at a Time. 🌱{"\n"}
            Every tree you plant is a step toward a healthier planet.{"\n"}
            Join the mission. Start planting today!
          </Text>

          <Link href="/sign-in" asChild>
            <Pressable style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
              <LinearGradient
                colors={['#6FCF8C', '#2E7D32']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradient}
              >
                <Text style={styles.buttonText}>Sign In</Text>
              </LinearGradient>
            </Pressable>
          </Link>
        </View>
      </ImageBackground>
    </View>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  image: {
    flex: 1,
    width: '100%',
    height: '100%',
  },

  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.5)', 
    paddingHorizontal: 20,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 40,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
    marginBottom: 20,
  },

  subtitle: {
    color: '#E0F7EC',
    fontSize: 20,
    textAlign: 'center',
    fontWeight: '500',
    lineHeight: 28,
    marginBottom: 35,
    textShadowColor: 'rgba(0, 0, 0, 0.6)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },

  button: {
    width: 220,
    borderRadius: 11,
    overflow: 'hidden',
    elevation: 6,
  },

  buttonPressed: {
    opacity: 0.9,
  },

  gradient: {
    paddingVertical: 18,
    borderRadius: 30,
    alignItems: 'center',
  },

  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
});
