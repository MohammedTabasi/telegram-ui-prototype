import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { stories } from '../data/folders';
import { currentUser, ME } from '../data/sampleData';
import { getContact, useTheme } from '../state/AppContext';
import { Avatar } from './Avatar';
import { HeaderButton } from './AppHeader';
import { Icon } from './Icon';

const RING = ['#5BE36B', '#3FC9D6'] as const;

/** Green ring around the avatar of someone with a new story. */
export function StoryRing({ contactId, size, gapColor }: { contactId: string; size: number; gapColor: string }) {
  const contact = getContact(contactId);
  return (
    <LinearGradient colors={RING} style={[styles.center, { width: size, height: size, borderRadius: size / 2 }]}>
      <View style={[styles.center, { backgroundColor: gapColor, width: size - 4, height: size - 4, borderRadius: size / 2 }]}>
        <Avatar id={contact.id} name={contact.name} photo={contact.photo} size={size - 9} />
      </View>
    </LinearGradient>
  );
}

/** The large row that appears when the chat list is pulled down. */
export function StoriesRow() {
  const theme = useTheme();
  const [open, setOpen] = useState<number | null>(null);
  const label = [styles.name, { color: theme.text }];
  return (
    <View style={styles.row}>
      <View style={styles.item}>
        <View style={[styles.center, styles.mine]}>
          <Avatar id={ME} name={currentUser.name} photo={currentUser.photo} size={50} />
          <View style={[styles.plus, { backgroundColor: theme.accent, borderColor: theme.background }]}>
            <Icon name="plus" size={14} color="#FFFFFF" />
          </View>
        </View>
        <Text numberOfLines={1} style={label}>My Story</Text>
      </View>
      {stories.map((story, index) => {
        const name = getContact(story.contactId).name;
        return (
          <Pressable key={story.contactId} style={styles.item} onPress={() => setOpen(index)} accessibilityRole="button" accessibilityLabel={`Story of ${name}`}>
            <StoryRing contactId={story.contactId} size={59} gapColor={theme.background} />
            <Text numberOfLines={1} style={label}>{name.split(' ')[0]}</Text>
          </Pressable>
        );
      })}
      {open !== null && <StoryViewer key={open} index={open} onChange={setOpen} />}
    </View>
  );
}

/** Full-screen story with a progress bar. Tap the right side for the next one. */
function StoryViewer({ index, onChange }: { index: number; onChange: (index: number | null) => void }) {
  const insets = useSafeAreaInsets();
  const progress = useRef(new Animated.Value(0)).current;
  const story = stories[index];
  const contact = getContact(story.contactId);
  const next = () => onChange(index + 1 < stories.length ? index + 1 : null);

  useEffect(() => {
    const run = Animated.timing(progress, { toValue: 1, duration: 4500, easing: Easing.linear, useNativeDriver: false });
    run.start(({ finished }) => { if (finished) next(); });
    return () => run.stop();
    // The viewer is remounted for every story, so this runs once per story.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Modal visible animationType="fade" onRequestClose={() => onChange(null)} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.viewer}>
        <Image source={story.photo} style={StyleSheet.absoluteFill} resizeMode="cover" />
        <View style={styles.zones}>
          <Pressable style={styles.zone} onPress={() => onChange(Math.max(0, index - 1))} accessibilityLabel="Previous story" />
          <Pressable style={styles.zone} onPress={next} accessibilityLabel="Next story" />
        </View>
        <LinearGradient colors={['rgba(0,0,0,0.6)', 'rgba(0,0,0,0)']} style={[styles.viewerTop, { paddingTop: insets.top + 8 }]}>
          <View style={styles.track}>
            <Animated.View style={[styles.fill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]} />
          </View>
          <View style={styles.viewerBar}>
            <Avatar id={contact.id} name={contact.name} photo={contact.photo} size={36} />
            <Text style={styles.viewerName}>{contact.name}</Text>
            <HeaderButton icon="close" label="Close story" color="#FFFFFF" onPress={() => onChange(null)} />
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', paddingHorizontal: 8, gap: 4 },
  item: { width: 70, alignItems: 'center', gap: 5 },
  mine: { width: 59, height: 59 },
  plus: { position: 'absolute', right: 0, bottom: 2, width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 12, fontWeight: '500' },
  viewer: { flex: 1, backgroundColor: '#000000' },
  zones: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  zone: { flex: 1 },
  viewerTop: { paddingHorizontal: 10, paddingBottom: 30 },
  track: { height: 3, borderRadius: 2, backgroundColor: 'rgba(255,255,255,0.35)', overflow: 'hidden' },
  fill: { height: 3, backgroundColor: '#FFFFFF' },
  viewerBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 },
  viewerName: { flex: 1, color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
