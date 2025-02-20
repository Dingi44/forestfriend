import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity, ImageBackground, Pressable
} from 'react-native';
import { Link } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import loginScreenImg from "../assets/images/login-screen.png";

const SignInScreen = () => {
  const [state, setState] = useState({
    email: '',
    password: '',
  });

  return (
    <View style={styles.container}>
      <ImageBackground source={loginScreenImg} style={styles.image}>
        <View style={styles.overlay}>
          <Text style={styles.title}>Log In</Text>

          {/* Email Input */}
          <View style={styles.inputView}>
            <TextInput
              style={styles.inputText}
              placeholder="Email"
              placeholderTextColor="#ccc"
              onChangeText={text => setState(prev => ({ ...prev, email: text }))}
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputView}>
            <TextInput
              style={styles.inputText}
              secureTextEntry
              placeholder="Password"
              placeholderTextColor="#ccc"
              onChangeText={text => setState(prev => ({ ...prev, password: text }))}
            />
          </View>

          {/* Forgot Password Link */}
          <TouchableOpacity>
            <Text style={styles.forgotAndSignUpText}>Forgot Password?</Text>
          </TouchableOpacity>

          {/* Sign In Button */}
          <Link href="/home" asChild>
            <Pressable style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]}>
              <LinearGradient
                colors={['#6FCF8C', '#2E7D32']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.gradient}
              >
                <Text style={styles.buttonText}>Confirm</Text>
              </LinearGradient>
            </Pressable>
          </Link>

          {/* Sign Up Link */}
          <TouchableOpacity>
            <Text style={styles.forgotAndSignUpText}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
};

export default SignInScreen;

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
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
    marginBottom: 30,
  },

  inputView: {
    width: '85%',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 25,
    height: 50,
    justifyContent: 'center',
    paddingHorizontal: 20,
    marginBottom: 15,
  },

  inputText: {
    height: 50,
    color: '#fff',
    fontSize: 16,
  },

  forgotAndSignUpText: {
    color: '#6FCF8C',
    fontSize: 14,
    marginTop: 30,
    marginBottom:30,
    textDecorationLine: 'underline',
  },

  button: {
    width: 200,
    borderRadius: 25,
    overflow: 'hidden',
    elevation: 5,
    marginTop: 20,

  },

  buttonPressed: {
    opacity: 0.85,
  },

  gradient: {
    paddingVertical: 15,
    borderRadius: 25,
    alignItems: 'center',
  },

  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
});
