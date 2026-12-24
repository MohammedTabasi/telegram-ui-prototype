import React, { useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppHeader } from '../components/AppHeader';
import { Icon, IconName } from '../components/Icon';
import { useNotice } from '../components/Notice';
import { peerColor } from '../theme/theme';
import { chatIdentity, getShared, useChat, useTheme } from '../state/AppContext';
import { formatFull, plural } from '../utils/format';
import type { ScreenProps } from '../navigation/types';

const tabs = ['Media', 'Files', 'Links'] as const;
type Tab = (typeof tabs)[number];
const COLUMNS = 3;
const GAP = 2;

export function SharedMediaScreen({ navigation, route }: ScreenProps<'SharedMedia'>) {
  const { chatId } = route.params;
  const theme = useTheme();
  const notice = useNotice();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [tab, setTab] = useState<Tab>('Media');
  const { name } = chatIdentity(useChat(chatId));
  const { media, files, links } = getShared(chatId);
  const tile = (width - GAP * (COLUMNS - 1)) / COLUMNS;
  const counts = { Media: plural(media.length, 'photo'), Files: plural(files.length, 'file'), Links: plural(links.length, 'link') };
  const padding = { paddingBottom: insets.bottom };

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <AppHeader title={name} subtitle={counts[tab]} />
      <View style={[styles.tabs, { backgroundColor: theme.card, borderColor: theme.glassBorder }]} accessibilityRole="tablist">
        {tabs.map((t) => (
          <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, t === tab && { backgroundColor: theme.selected }]} accessibilityRole="tab" accessibilityLabel={t} accessibilityState={{ selected: t === tab }}>
            <Text style={[styles.tabText, { color: t === tab ? theme.accent : theme.muted }]}>{t}</Text>
          </Pressable>
        ))}
      </View>

      {tab === 'Media' && (
        <FlatList
          key="media" data={media} keyExtractor={(m) => m.id} numColumns={COLUMNS}
          columnWrapperStyle={{ gap: GAP }} contentContainerStyle={[{ gap: GAP }, padding]}
          ListEmptyComponent={<Empty icon="image-outline" text="Photos shared in this chat will appear here" />}
          renderItem={({ item, index }) => (
            <Pressable onPress={() => navigation.navigate('MediaViewer', { chatId, index })} accessibilityRole="imagebutton" accessibilityLabel={`Photo ${index + 1}`}>
              <Image source={item.source} style={{ width: tile, height: tile }} />
            </Pressable>
          )}
        />
      )}
      {tab === 'Files' && (
        <FlatList
          key="files" data={files} keyExtractor={(f) => f.id} contentContainerStyle={padding}
          ListEmptyComponent={<Empty icon="file-outline" text="Files shared in this chat will appear here" />}
          renderItem={({ item }) => {
            const extension = item.name.split('.').pop() ?? '';
            return (
              <Pressable onPress={notice} accessibilityRole="button" accessibilityLabel={item.name} android_ripple={{ color: theme.pressed }} style={styles.row}>
                <View style={[styles.square, { backgroundColor: peerColor(extension).avatar[1] }]}>
                  <Text style={styles.extension}>{extension}</Text>
                </View>
                <View style={[styles.rowBody, { borderBottomColor: theme.divider }]}>
                  <Text numberOfLines={1} style={[styles.rowTitle, { color: theme.text }]}>{item.name}</Text>
                  <Text style={[styles.rowDetail, { color: theme.muted }]}>{item.size} · {formatFull(item.time)}</Text>
                </View>
              </Pressable>
            );
          }}
        />
      )}
      {tab === 'Links' && (
        <FlatList
          key="links" data={links} keyExtractor={(l) => l.id} contentContainerStyle={padding}
          ListEmptyComponent={<Empty icon="link-variant" text="Links shared in this chat will appear here" />}
          renderItem={({ item }) => (
            <Pressable onPress={notice} accessibilityRole="link" accessibilityLabel={item.title} android_ripple={{ color: theme.pressed }} style={styles.row}>
              <View style={[styles.square, { backgroundColor: theme.selected }]}>
                <Text style={[styles.linkLetter, { color: theme.accent }]}>{item.title[0]}</Text>
              </View>
              <View style={[styles.rowBody, { borderBottomColor: theme.divider }]}>
                <Text numberOfLines={1} style={[styles.rowTitle, { color: theme.text }]}>{item.title}</Text>
                <Text numberOfLines={2} style={[styles.rowDetail, { color: theme.text }]}>{item.description}</Text>
                <Text style={[styles.rowDetail, { color: theme.accent }]}>{item.url}</Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}

function Empty({ icon, text }: { icon: IconName; text: string }) {
  const theme = useTheme();
  return (
    <View style={styles.empty}>
      <Icon name={icon} size={60} color={theme.badgeMuted} />
      <Text style={[styles.emptyText, { color: theme.muted }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', height: 42, marginHorizontal: 12, marginBottom: 10, padding: 3, borderRadius: 21, borderWidth: 1, boxShadow: '0 1px 3px rgba(0,0,0,0.06)' },
  tab: { flex: 1, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 15, fontWeight: '600' },
  row: { flexDirection: 'row', paddingLeft: 14, gap: 14, alignItems: 'center' },
  square: { width: 48, height: 48, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  extension: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  linkLetter: { fontSize: 22, fontWeight: '600' },
  rowBody: { flex: 1, minHeight: 70, justifyContent: 'center', paddingVertical: 10, paddingRight: 14, borderBottomWidth: StyleSheet.hairlineWidth },
  rowTitle: { fontSize: 16.5, fontWeight: '600' },
  rowDetail: { fontSize: 14, marginTop: 3 },
  empty: { alignItems: 'center', paddingTop: 110, paddingHorizontal: 60, gap: 14 },
  emptyText: { fontSize: 16, lineHeight: 23, textAlign: 'center' },
});
