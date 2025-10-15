import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Alert,
  Linking,
  TextInput,
  Platform,
  StatusBar,
  Image,
} from 'react-native';
import * as Location from 'expo-location';
import { Audio } from 'expo-av';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';

export default function App() {
  const [sound, setSound] = useState(null);
  const [page, setPage] = useState('home');
  const [familyNumbers, setFamilyNumbers] = useState(['', '', '']);

  // Load saved numbers when app starts
  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem('familyNumbers');
        if (saved) setFamilyNumbers(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading contacts:', e);
      }
    })();
  }, []);

  const saveFamilyNumbers = async (numbers) => {
    try {
      await AsyncStorage.setItem('familyNumbers', JSON.stringify(numbers));
      Alert.alert('Saved', 'Family contact numbers saved successfully');
    } catch (e) {
      console.error('Error saving contacts:', e);
      Alert.alert('Error', 'Failed to save contacts');
    }
  };

  const playAlarm = async () => {
    try {
      const { sound } = await Audio.Sound.createAsync(
        require('./assets/alarm.mp3')
      );
      setSound(sound);
      await sound.playAsync();
      setTimeout(async () => {
        await sound.stopAsync();
        await sound.unloadAsync();
      }, 10000);
    } catch (error) {
      console.error('Error playing alarm sound:', error);
    }
  };

  const triggerEmergency = async () => {
    playAlarm();
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission denied',
          'Location permission is needed to share your location.'
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Highest,
      });

      const message = `🚨 EMERGENCY! Please help me! My location: https://maps.google.com/?q=${location.coords.latitude},${location.coords.longitude}`;

      familyNumbers.forEach(async (num) => {
        if (num) {
          const smsUrl = Platform.select({
            ios: `sms:${num}&body=${encodeURIComponent(message)}`,
            android: `sms:${num}?body=${encodeURIComponent(message)}`,
          });
          if (await Linking.canOpenURL(smsUrl)) {
            await Linking.openURL(smsUrl);
          }
        }
      });

      Alert.alert(
        'Alert Sent',
        'Your location has been shared with your family.'
      );
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'An unexpected error occurred.');
    }
  };

  useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  // Contacts page
  if (page === 'contacts') {
    return (
      <LinearGradient
        colors={['#0f2027', '#203a43', '#2c5364']}
        style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.card}>
          <Text style={styles.title}>Save Emergency Contacts</Text>
          {familyNumbers.map((num, index) => (
            <TextInput
              key={index}
              placeholder={`Family Member ${index + 1} Phone`}
              placeholderTextColor="#aaa"
              value={num}
              onChangeText={(text) => {
                const updated = [...familyNumbers];
                updated[index] = text;
                setFamilyNumbers(updated);
              }}
              keyboardType="phone-pad"
              style={styles.input}
            />
          ))}

          <TouchableOpacity
            style={styles.saveButton}
            onPress={() => {
              saveFamilyNumbers(familyNumbers);
              setPage('home');
            }}>
            <Text style={styles.saveText}>💾 Save & Go Back</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  // Home page
  return (
    <LinearGradient
      colors={['#1a1a2e', '#16213e', '#0f3460']}
      style={styles.container}>
      <StatusBar barStyle="light-content" />

      <View style={{ alignItems: 'center' }}>
        {/* 🔹 Logo Image */}
        <Image
          source={require('./assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        <Text style={styles.appTitle}>HelpNet</Text>
        <Text style={styles.tagline}>Stay Safe. Stay Connected.</Text>
      </View>

      <TouchableOpacity style={styles.panicButton} onPress={triggerEmergency}>
        <Text style={styles.panicText}>PANIC</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.secondaryButton}
        onPress={() => setPage('contacts')}>
        <Text style={styles.secondaryText}>Manage Contacts</Text>
      </TouchableOpacity>

      <View style={styles.bottomMenu}>
        <TouchableOpacity style={styles.menuButton}>
          <Text style={styles.menuText}>Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuButton}>
          <Text style={styles.menuText}>Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuButton}>
          <Text style={styles.menuText}>Help</Text>
        </TouchableOpacity>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    paddingTop: 60, // extra breathing space for logo
  },
  logo: {
    width: 360,
    height: 160,
    marginBottom: 0,
    marginTop: -170,
  },
  appTitle: {
    color: '#fff',
    fontSize: 36,
    fontWeight: 'bold',
    letterSpacing: 2,
    marginBottom: 3,
    marginTop: -40,
  },
  tagline: {
    color: '#b0c4de',
    fontSize: 14,
    marginBottom: 30,
  },
  panicButton: {
    backgroundColor: '#e94560',
    padding: 70,
    borderRadius: 200,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#ff4b5c',
    shadowOpacity: 0.8,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 20,
    elevation: 15,
  },
  panicText: {
    color: '#fff',
    fontSize: 30,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  secondaryButton: {
    marginTop: 40,
    backgroundColor: '#00adb5',
    paddingVertical: 15,
    paddingHorizontal: 35,
    borderRadius: 30,
    elevation: 8,
  },
  secondaryText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  card: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 15,
    padding: 25,
    width: '90%',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowOffset: { width: 0, height: 5 },
    shadowRadius: 10,
  },
  title: {
    color: '#fff',
    fontSize: 22,
    marginBottom: 20,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    color: '#fff',
    width: '100%',
    padding: 12,
    borderRadius: 10,
    marginBottom: 15,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#00adb5',
  },
  saveButton: {
    backgroundColor: '#00adb5',
    padding: 14,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  saveText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
  bottomMenu: {
    position: 'absolute',
    bottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
  },
  menuButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  menuText: {
    color: '#fff',
    fontSize: 14,
  },
});
