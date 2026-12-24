import React from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TAB_BAR_SPACE } from '../components/FloatingTabBar';
import { ProfileHeader } from '../components/ProfileHeader';
import { ActionRow, Section } from '../components/rows';
import { currentUser, ME } from '../data/sampleData';
import { useApp } from '../state/AppContext';

/** The Profile tab. Not one of the 20 required screens. */
export function MyProfileScreen({ onOpenSettings }: { onOpenSettings: () => void }) {
  const { theme, phone } = useApp();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ flex: 1, backgroundColor: theme.backdrop }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + TAB_BAR_SPACE }}>
        <ProfileHeader
          id={ME} name={currentUser.name} photo={currentUser.photo} subtitle="online" back={false}
          actions={[{ icon: 'cog-outline', label: 'Settings', name: 'Open settings', onPress: onOpenSettings }]}
        />
        <Section>
          <ActionRow label={phone} detail="Mobile" />
          <ActionRow label={currentUser.bio} detail="Bio" />
          <ActionRow label={`@${currentUser.username}`} detail="Username" />
        </Section>
      </ScrollView>
    </View>
  );
}
