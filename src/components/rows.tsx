/** List building blocks shared by contacts, group members, settings and profiles. */
import React from 'react';
import { Platform, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useTheme } from '../state/AppContext';
import type { Contact } from '../data/types';
import { Avatar } from './Avatar';
import { Icon, IconName } from './Icon';

// The browser preview colours the "on" thumb with its own prop; Android uses thumbColor.
const webThumb = Platform.OS === 'web' ? { activeThumbColor: '#FFFFFF' } : null;

type PersonRowProps = {
  contact: Pick<Contact, 'id' | 'name' | 'status' | 'photo'>;
  onPress?: () => void;
  /** Small text on the right, e.g. "owner" or "admin". */
  tag?: string;
  /** undefined = no selection control. */
  selected?: boolean;
};

export function PersonRow({ contact, onPress, tag, selected }: PersonRowProps) {
  const theme = useTheme();
  const selectable = selected !== undefined;
  return (
    <Pressable
      onPress={onPress} disabled={!onPress} android_ripple={{ color: theme.pressed }} style={styles.person}
      accessibilityRole={selectable ? 'checkbox' : 'button'} accessibilityLabel={contact.name}
      accessibilityState={selectable ? { checked: selected } : undefined} aria-checked={selectable ? selected : undefined}
    >
      <View>
        <Avatar id={contact.id} name={contact.name} photo={contact.photo} size={46} />
        {selected && (
          <View style={[styles.check, { backgroundColor: theme.accent, borderColor: theme.background }]}>
            <Icon name="check-bold" size={12} color="#FFFFFF" />
          </View>
        )}
      </View>
      <View style={styles.flex}>
        <Text numberOfLines={1} style={[styles.name, { color: theme.text }]}>{contact.name}</Text>
        <Text numberOfLines={1} style={[styles.status, { color: contact.status === 'online' ? theme.accent : theme.muted }]}>
          {contact.status}
        </Text>
      </View>
      {!!tag && <Text style={[styles.tag, { color: theme.accent }]}>{tag}</Text>}
    </Pressable>
  );
}

function RowIcon({ icon, color, tile }: { icon: IconName; color: string; tile?: string }) {
  if (!tile) return <Icon name={icon} size={25} color={color} style={styles.actionIcon} />;
  return (
    <View style={[styles.tile, { backgroundColor: tile }]}>
      <Icon name={icon} size={19} color="#FFFFFF" />
    </View>
  );
}

type ActionRowProps = {
  icon?: IconName;
  label: string;
  /** Gray text on the right. */
  value?: string;
  /** Gray text under the label. */
  detail?: string;
  color?: string;
  /** Settings style: white icon on a colored rounded square. */
  tile?: string;
  onPress?: () => void;
};

export function ActionRow({ icon, label, value, detail, color, tile, onPress }: ActionRowProps) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress} disabled={!onPress} android_ripple={{ color: theme.pressed }} style={styles.action}
      accessibilityRole={onPress ? 'button' : undefined}
    >
      {icon && <RowIcon icon={icon} color={color ?? theme.icon} tile={tile} />}
      <View style={styles.flex}>
        <Text style={[styles.actionLabel, { color: color ?? theme.text }]}>{label}</Text>
        {!!detail && <Text style={[styles.detail, { color: theme.muted }]}>{detail}</Text>}
      </View>
      {!!value && <Text style={[styles.value, { color: theme.accent }]}>{value}</Text>}
    </Pressable>
  );
}

type ToggleRowProps = { icon?: IconName; tile?: string; label: string; detail?: string; value: boolean; onChange: (value: boolean) => void };

export function ToggleRow({ icon, tile, label, detail, value, onChange }: ToggleRowProps) {
  const theme = useTheme();
  // Dragging the switch turns it on or off. It starts before the swipe between the main pages can.
  const drag = usePanGesture({
    activeOffsetX: [-8, 8], failOffsetY: [-12, 12], disableReanimated: true, runOnJS: true,
    onDeactivate: (e) => {
      const on = e.translationX > 0;
      if (!e.canceled && Math.abs(e.translationX) > 4 && on !== value) onChange(on);
    },
  });
  return (
    <Pressable
      style={styles.action} onPress={() => onChange(!value)} android_ripple={{ color: theme.pressed }}
      accessibilityRole="switch" accessibilityLabel={label} accessibilityState={{ checked: value }} aria-checked={value}
    >
      {icon && <RowIcon icon={icon} color={theme.icon} tile={tile} />}
      <View style={styles.flex}>
        <Text style={[styles.actionLabel, { color: theme.text }]}>{label}</Text>
        {!!detail && <Text style={[styles.detail, { color: theme.muted }]}>{detail}</Text>}
      </View>
      {/* The whole row handles the tap, so the switch only displays the value. */}
      <GestureDetector gesture={drag} touchAction="pan-y">
        <View importantForAccessibility="no-hide-descendants" aria-hidden>
          <View pointerEvents="none">
            <Switch
              {...webThumb} value={value} onValueChange={onChange} thumbColor="#FFFFFF"
              trackColor={{ true: theme.accent, false: theme.dark ? '#555555' : '#C6C8CE' }}
            />
          </View>
        </View>
      </GestureDetector>
    </Pressable>
  );
}

/** A rounded card with an optional colored title. */
export function Section({ title, footer, children }: { title?: string; footer?: string; children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <>
      <View style={[styles.section, { backgroundColor: theme.card }]}>
        {!!title && <Text accessibilityRole="header" style={[styles.sectionTitle, { color: theme.accent }]}>{title}</Text>}
        {children}
      </View>
      {footer ? <Text style={[styles.footer, { color: theme.muted }]}>{footer}</Text> : <View style={styles.gap} />}
    </>
  );
}

export function ListLabel({ children }: { children: string }) {
  const theme = useTheme();
  return <Text accessibilityRole="header" style={[styles.listLabel, { color: theme.muted, backgroundColor: theme.background }]}>{children}</Text>;
}

/** Round floating action button. */
export function Fab({ icon, label, onPress, style }: { icon: IconName | React.ReactElement; label: string; onPress: () => void; style?: object }) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={onPress} accessibilityRole="button" accessibilityLabel={label} android_ripple={{ color: 'rgba(255,255,255,0.3)', radius: 25 }}
      style={[styles.fab, { backgroundColor: theme.accent }, style]}
    >
      {typeof icon === 'string' ? <Icon name={icon} size={25} color="#FFFFFF" /> : icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  person: { flexDirection: 'row', alignItems: 'center', minHeight: 60, paddingHorizontal: 14, gap: 14 },
  check: { position: 'absolute', right: -3, bottom: -3, width: 21, height: 21, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 16.5, fontWeight: '600' },
  status: { fontSize: 14, marginTop: 2 },
  tag: { fontSize: 13.5 },
  action: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 18, paddingVertical: 8, gap: 12 },
  actionIcon: { width: 36 },
  tile: { width: 30, height: 30, borderRadius: 9, alignItems: 'center', justifyContent: 'center', marginRight: 6 },
  actionLabel: { fontSize: 16.5 },
  detail: { fontSize: 13.5, marginTop: 2 },
  value: { fontSize: 16 },
  section: { paddingVertical: 4, marginHorizontal: 12, borderRadius: 20, overflow: 'hidden' },
  sectionTitle: { fontSize: 15, fontWeight: '600', paddingHorizontal: 18, paddingTop: 12, paddingBottom: 6 },
  gap: { height: 12 },
  footer: { fontSize: 13.5, paddingHorizontal: 30, paddingTop: 8, paddingBottom: 16 },
  listLabel: { fontSize: 14, fontWeight: '600', paddingHorizontal: 16, paddingVertical: 6 },
  fab: { width: 50, height: 50, borderRadius: 25, alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 6px rgba(0,0,0,0.3)' },
});
