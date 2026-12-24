import React, { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_SPACE } from '../components/FloatingTabBar';
import { ProfileHeader } from '../components/ProfileHeader';
import { ActionRow, Section, ToggleRow } from '../components/rows';
import { currentUser, ME } from '../data/sampleData';
import { useApp } from '../state/AppContext';
import { useSwitchTheme } from '../theme/ThemeTransition';

export function SettingsScreen() {
  const navigation = useNavigation();
  const switchTheme = useSwitchTheme();
  const { theme, phone } = useApp();
  const insets = useSafeAreaInsets();
  const [alerts, setAlerts] = useState(true);
  const [sounds, setSounds] = useState(true);

  return (
    <View style={{ flex: 1, backgroundColor: theme.backdrop }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_SPACE }}>
        <ProfileHeader id={ME} name={currentUser.name} photo={currentUser.photo} subtitle={`${phone} · @${currentUser.username}`} back={false} />
        <Section title="Account">
          <ActionRow label={phone} detail="Phone number" />
          <ActionRow label={`@${currentUser.username}`} detail="Username" />
          <ActionRow label={currentUser.bio} detail="Bio" />
        </Section>
        <Section title="Appearance">
          <ActionRow
            icon="palette-outline" tile="#2199F0" label="Chat Appearance" detail="Theme, accent color, text size"
            onPress={() => navigation.navigate('ChatAppearance')}
          />
          <ToggleRow icon="weather-night" tile="#6C6FDB" label="Dark Mode" value={theme.dark} onChange={(on) => switchTheme(on ? 'dark' : 'light')} />
        </Section>
        <Section title="Notifications">
          <ToggleRow icon="bell-outline" tile="#EE5A52" label="Message Alerts" value={alerts} onChange={setAlerts} />
          <ToggleRow icon="volume-high" tile="#F08C2E" label="In-App Sounds" value={sounds} onChange={setSounds} />
        </Section>
        <Section title="More">
          <ActionRow icon="translate" tile="#A35FD6" label="Language" value="English" />
          <ActionRow
            icon="logout" label="Log Out" color={theme.danger}
            onPress={() => navigation.reset({ index: 0, routes: [{ name: 'Welcome' }] })}
          />
        </Section>
      </ScrollView>
    </View>
  );
}
