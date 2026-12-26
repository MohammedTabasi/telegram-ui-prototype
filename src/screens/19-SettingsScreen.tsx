import React, { useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import app from '../../app.json';
import { AppHeader, HeaderButton, HeaderMenu, HeaderPill } from '../components/AppHeader';
import { Avatar } from '../components/Avatar';
import { TAB_BAR_SPACE } from '../components/FloatingTabBar';
import { GlassScene } from '../components/Glass';
import { Icon } from '../components/Icon';
import { useNotice } from '../components/Notice';
import { ActionRow, Section, ToggleRow } from '../components/rows';
import { currentUser, ME } from '../data/sampleData';
import { useApp } from '../state/AppContext';
import { useSwitchTheme } from '../theme/ThemeTransition';

export function SettingsScreen({ onOpenProfile }: { onOpenProfile: () => void }) {
  const navigation = useNavigation();
  const switchTheme = useSwitchTheme();
  const notice = useNotice();
  const { theme, phone } = useApp();
  const insets = useSafeAreaInsets();
  const [alerts, setAlerts] = useState(true);
  const [sounds, setSounds] = useState(true);
  const scrollY = useRef(new Animated.Value(0)).current;
  const between = (inputRange: number[], outputRange: number[]) => scrollY.interpolate({ inputRange, outputRange, extrapolate: 'clamp' });
  const logOut = () => navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] });

  const content = (
    <Animated.ScrollView
      contentContainerStyle={{ paddingTop: insets.top + 30, paddingBottom: insets.bottom + TAB_BAR_SPACE + 4 }} scrollEventThrottle={16}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
    >
      {/* The avatar shrinks away first, then the name passes under the header and the title replaces it. */}
      <View style={styles.account}>
        <Animated.View style={{ opacity: between([25, 85], [1, 0]), transform: [{ scale: between([0, 90], [1, 0.45]) }] }}>
          <Pressable onPress={notice} accessibilityRole="button" accessibilityLabel="Set profile photo">
            <Avatar id={ME} name={currentUser.name} photo={currentUser.photo} size={92} />
            <Animated.View style={[styles.camera, { backgroundColor: theme.accent, opacity: between([0, 30], [1, 0]), transform: [{ scale: between([0, 30], [1, 0.4]) }] }]}>
              <Icon name="camera" size={16} color="#FFFFFF" />
            </Animated.View>
          </Pressable>
        </Animated.View>
        <Animated.View style={[styles.names, { opacity: between([98, 122], [1, 0]) }]}>
          <Text numberOfLines={1} style={[styles.name, { color: theme.text }]}>{currentUser.name}</Text>
          <Text numberOfLines={1} style={{ color: theme.muted, fontSize: 14.5 }}>{phone} · @{currentUser.username}</Text>
        </Animated.View>
      </View>

      <Section title="Account">
        <ActionRow icon="account-circle" tile="#2199F0" label="Account" detail="Number, Username, Bio" onPress={onOpenProfile} />
        <ActionRow icon="key-variant" tile="#3DBB4B" label="Privacy & Security" detail="Last Seen, Devices, Passkeys" onPress={notice} />
        <ActionRow icon="laptop" tile="#27A9BC" label="Devices" detail="Manage connected devices" onPress={notice} />
      </Section>
      <Section title="Appearance">
        <ActionRow
          icon="palette" tile="#F09A1A" label="Chat Appearance" detail="Theme, accent color, text size"
          onPress={() => navigation.navigate('ChatAppearance')}
        />
        <ToggleRow icon="weather-night" tile="#6C6FDB" label="Dark Mode" detail="Black theme for the whole app" value={theme.dark} onChange={(on) => switchTheme(on ? 'dark' : 'light')} />
        <ActionRow icon="folder" tile="#2199F0" label="Chat Folders" detail="Sort chats into folders" onPress={notice} />
      </Section>
      <Section title="Notifications and data">
        <ToggleRow icon="bell" tile="#EE5A52" label="Message Alerts" detail="Show new messages" value={alerts} onChange={setAlerts} />
        <ToggleRow icon="volume-high" tile="#E8486A" label="In-App Sounds" detail="Play a sound in open chats" value={sounds} onChange={setSounds} />
        <ActionRow icon="chart-pie" tile="#4A74E8" label="Data and Storage" detail="Media download settings" onPress={notice} />
        <ActionRow icon="battery-50" tile="#F08C2E" label="Power Saving" detail="Reduce power usage on low charge" onPress={notice} />
        <ActionRow icon="web" tile="#A35FD6" label="Language" detail="English" onPress={notice} />
      </Section>
      <Section title="Help">
        <ActionRow icon="message-processing" tile="#F09A1A" label="Ask a Question" detail="Write to support" onPress={notice} />
        <ActionRow icon="help-circle" tile="#2199F0" label="Telegram FAQ" detail="Answers to common questions" onPress={notice} />
        <ActionRow icon="shield-check" tile="#3DBB4B" label="Privacy Policy" detail="How your data is used" onPress={notice} />
      </Section>
      <Section>
        <ActionRow icon="logout" tile={theme.danger} label="Log Out" color={theme.danger} onPress={logOut} />
      </Section>
      <Text style={[styles.version, { color: theme.muted }]}>{app.expo.name} {app.expo.version}</Text>
    </Animated.ScrollView>
  );

  return (
    <View style={{ flex: 1, backgroundColor: theme.backdrop }}>
      <GlassScene color={theme.backdrop} content={content}>
        <AppHeader
          fade={between([60, 110], [0, 1])} title="Settings" titleOpacity={between([112, 136], [0, 1])} background={theme.backdrop}
          left={<HeaderButton glass icon="qrcode" label="Show QR code" onPress={() => navigation.navigate('QrCode')} />}
          right={
            <HeaderPill>
              <HeaderButton icon="magnify" label="Search settings" onPress={notice} />
              <HeaderMenu
                right={11}
                items={[
                  { icon: 'camera-plus-outline', label: 'Set Profile Photo', onPress: notice },
                  { icon: 'logout', label: 'Log Out', onPress: logOut },
                ]}
              />
            </HeaderPill>
          }
        />
      </GlassScene>
    </View>
  );
}

const styles = StyleSheet.create({
  account: { alignItems: 'center', paddingBottom: 18 },
  camera: { position: 'absolute', right: 0, bottom: 0, width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  names: { alignItems: 'center', marginTop: 10, gap: 3, paddingHorizontal: 20 },
  name: { fontSize: 23, fontWeight: '700' },
  version: { textAlign: 'center', fontSize: 13, paddingTop: 4, paddingBottom: 12 },
});
