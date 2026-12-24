import React from 'react';
import { ImageSourcePropType, Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../state/AppContext';
import { AppHeader } from './AppHeader';
import { Avatar } from './Avatar';
import { Icon, IconName } from './Icon';

export type ProfileAction = {
  icon: IconName;
  label: string;
  /** Longer name for screen readers. */
  name: string;
  onPress: () => void;
};

type Props = {
  id: string;
  name: string;
  subtitle: string;
  photo?: ImageSourcePropType;
  verified?: boolean;
  /** Round-cornered buttons under the name. */
  actions?: ProfileAction[];
  /** Tab pages have no back button. */
  back?: boolean;
};

/** Centered header shared by contact, group, channel and account pages. */
export function ProfileHeader({ id, name, subtitle, photo, verified, actions = [], back = true }: Props) {
  const theme = useTheme();
  return (
    <View>
      <AppHeader title="" background={theme.backdrop} left={back ? undefined : <View />} />
      <View style={[styles.card, { marginTop: back ? -26 : -34 }]}>
        <Avatar id={id} name={name} photo={photo} size={100} />
        <View style={styles.nameLine}>
          <Text numberOfLines={2} style={[styles.name, { color: theme.text }]}>{name}</Text>
          {verified && <Icon name="check-decagram" size={21} color={theme.accent} />}
        </View>
        <Text numberOfLines={1} style={[styles.subtitle, { color: subtitle === 'online' ? theme.accent : theme.muted }]}>{subtitle}</Text>
        {actions.length > 0 && (
          <View style={styles.actions}>
            {actions.map((action) => (
              <Pressable
                key={action.label} onPress={action.onPress} accessibilityRole="button" accessibilityLabel={action.name}
                android_ripple={{ color: theme.pressed }} style={[styles.action, { backgroundColor: theme.card }]}
              >
                <Icon name={action.icon} size={24} color={theme.accent} />
                <Text style={[styles.actionLabel, { color: theme.accent }]}>{action.label}</Text>
              </Pressable>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', paddingHorizontal: 12, paddingBottom: 14 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  name: { fontSize: 23, fontWeight: '700', textAlign: 'center', flexShrink: 1 },
  subtitle: { fontSize: 14.5, marginTop: 3 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 18, alignSelf: 'stretch' },
  action: { flex: 1, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center', gap: 3, overflow: 'hidden' },
  actionLabel: { fontSize: 12.5, fontWeight: '600' },
});
