import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PrimaryButton } from '../components/form';
import { useTheme } from '../state/AppContext';
import type { ScreenProps } from '../navigation/types';

export function WelcomeScreen({ navigation }: ScreenProps<'Welcome'>) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.screen, { backgroundColor: theme.background, paddingTop: insets.top, paddingBottom: insets.bottom + 28 }]}>
      <StatusBar style={theme.dark ? 'light' : 'dark'} />
      <View style={styles.center}>
        <Image source={require('../../assets/logo.png')} style={styles.logo} accessibilityLabel="App logo" />
        <Text style={[styles.title, { color: theme.text }]}>Telegram</Text>
        <Text style={[styles.intro, { color: theme.muted }]}>
          Fast and simple messaging.{'\n'}Your chats, groups and channels in one place.
        </Text>
      </View>
      <PrimaryButton label="Start Messaging" onPress={() => navigation.navigate('PhoneNumber')} />
      <Text style={[styles.note, { color: theme.muted }]}>Student UI prototype. Not affiliated with Telegram.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 28 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: 138, height: 138, marginBottom: 34 },
  title: { fontSize: 28, fontWeight: '600', marginBottom: 10 },
  intro: { fontSize: 16, lineHeight: 24, textAlign: 'center' },
  note: { fontSize: 12.5, textAlign: 'center', marginTop: 16 },
});
