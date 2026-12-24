import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Slider from '@react-native-community/slider';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '../components/AppHeader';
import { ChatWallpaper } from '../components/ChatWallpaper';
import { Icon } from '../components/Icon';
import { MessageBubble } from '../components/MessageBubble';
import { Section } from '../components/rows';
import { useApp } from '../state/AppContext';
import { useSwitchTheme } from '../theme/ThemeTransition';
import { AccentId, accents, Mode } from '../theme/theme';
import type { ScreenProps } from '../navigation/types';

const MIN_SIZE = 12;
const MAX_SIZE = 24;
const previewTime = Date.now();

export function ChatAppearanceScreen(_: ScreenProps<'ChatAppearance'>) {
  const { theme, mode, accent, textSize, dispatch } = useApp();
  const switchTheme = useSwitchTheme();
  const insets = useSafeAreaInsets();

  return (
    <View style={{ flex: 1, backgroundColor: theme.backdrop }}>
      <AppHeader title="Chat Appearance" background={theme.backdrop} />

      {/* The real MessageBubble, not a copy: it reads the same settings as the chats. */}
      <View style={styles.preview} testID="preview">
        <ChatWallpaper height={320} />
        <View style={styles.incoming}>
          <MessageBubble outgoing={false} text="Does the new look suit you?" time={previewTime - 120_000} />
        </View>
        <View style={styles.outgoing}>
          <MessageBubble outgoing read text="Yes! I can change the theme, the color and the text size." time={previewTime} />
        </View>
      </View>

      <ScrollView contentContainerStyle={{ paddingTop: 12, paddingBottom: insets.bottom }}>
        <Section title="Message text size">
          <View style={styles.sliderRow}>
            <Text style={{ color: theme.muted, fontSize: 14 }}>A</Text>
            <Slider
              style={styles.slider} minimumValue={MIN_SIZE} maximumValue={MAX_SIZE} step={1} value={textSize}
              onValueChange={(size) => dispatch({ type: 'setTextSize', size })} accessibilityLabel="Message text size"
              minimumTrackTintColor={theme.accent} maximumTrackTintColor={theme.muted} thumbTintColor={theme.accent}
            />
            <Text style={{ color: theme.muted, fontSize: 23 }}>A</Text>
            <Text testID="text-size" style={[styles.size, { color: theme.accent }]}>{textSize}</Text>
          </View>
        </Section>

        <Section title="Theme">
          <View style={styles.themes}>
            {(['light', 'dark'] as Mode[]).map((m) => (
              <ThemeCard key={m} mode={m} selected={m === mode} onPress={(from) => switchTheme(m, from)} />
            ))}
          </View>
        </Section>

        <Section title="Accent color">
          <View style={styles.colors} accessibilityRole="radiogroup">
            {(Object.keys(accents) as AccentId[]).map((id) => (
              <Pressable
                key={id} onPress={() => dispatch({ type: 'setAccent', accent: id })} accessibilityRole="radio" accessibilityLabel={`${id} accent`}
                accessibilityState={{ checked: id === accent }} style={[styles.ring, { borderColor: id === accent ? accents[id].main : 'transparent' }]}
              >
                <View style={[styles.color, { backgroundColor: accents[id].main }]}>
                  {id === accent && <Icon name="check" size={20} color="#FFFFFF" />}
                </View>
              </Pressable>
            ))}
          </View>
        </Section>
      </ScrollView>
    </View>
  );
}

function ThemeCard({ mode, selected, onPress }: { mode: Mode; selected: boolean; onPress: (from: { x: number; y: number }) => void }) {
  const { theme, accent } = useApp();
  const dark = mode === 'dark';
  const colors = accents[accent];
  return (
    <Pressable
      onPress={(e) => onPress({ x: e.nativeEvent.pageX, y: e.nativeEvent.pageY })}
      accessibilityRole="radio" accessibilityLabel={`${mode} theme`} accessibilityState={{ checked: selected }} style={styles.themeCard}>
      <View style={[styles.themeArt, { backgroundColor: dark ? '#131416' : colors.wallpaper[1], borderColor: selected ? theme.accent : theme.divider }]}>
        <View style={[styles.miniIn, { backgroundColor: dark ? '#2A2A2A' : '#FFFFFF' }]} />
        <View style={[styles.miniOut, { backgroundColor: dark ? colors.bubbleDark : colors.bubbleLight }]} />
      </View>
      <View style={styles.themeLabel}>
        <Icon name={selected ? 'radiobox-marked' : 'radiobox-blank'} size={21} color={selected ? theme.accent : theme.muted} />
        <Text style={{ color: theme.text, fontSize: 16 }}>{dark ? 'Dark' : 'Light'}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  preview: { minHeight: 168, marginHorizontal: 12, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 16, gap: 8, justifyContent: 'center', overflow: 'hidden' },
  incoming: { alignItems: 'flex-start' },
  outgoing: { alignItems: 'flex-end' },
  sliderRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, height: 52, gap: 6 },
  slider: { flex: 1, height: 40 },
  size: { width: 30, textAlign: 'right', fontSize: 16.5, fontWeight: '600' },
  themes: { flexDirection: 'row', gap: 14, paddingHorizontal: 20, paddingBottom: 12 },
  themeCard: { flex: 1, gap: 8 },
  themeArt: { height: 92, borderRadius: 12, borderWidth: 2, padding: 13, justifyContent: 'center', gap: 8 },
  miniIn: { width: '62%', height: 22, borderRadius: 11 },
  miniOut: { width: '62%', height: 22, borderRadius: 11, alignSelf: 'flex-end' },
  themeLabel: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 },
  colors: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 18, paddingBottom: 14, paddingTop: 2 },
  ring: { width: 50, height: 50, borderRadius: 25, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  color: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
});
