import React, { useRef, useState } from 'react';
import { FlatList, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeaderButton } from '../components/AppHeader';
import { Icon } from '../components/Icon';
import { SystemBars } from '../components/SystemBars';
import type { MediaItem } from '../data/types';
import { getShared, senderName } from '../state/AppContext';
import { formatFull } from '../utils/format';
import type { ScreenProps } from '../navigation/types';

export function MediaViewerScreen({ navigation, route }: ScreenProps<'MediaViewer'>) {
  const { chatId, index: startIndex } = route.params;
  const { media } = getShared(chatId);
  const insets = useSafeAreaInsets();
  const { width, height } = useSafeAreaFrame();
  const list = useRef<FlatList<MediaItem>>(null);
  const [index, setIndex] = useState(startIndex);
  const current = media[index];

  const goTo = (next: number) => {
    list.current?.scrollToIndex({ index: next, animated: true });
    setIndex(next);
  };

  return (
    <View style={styles.screen}>
      <SystemBars dark color="#000000" />
      <FlatList
        ref={list} data={media} horizontal pagingEnabled keyExtractor={(m) => m.id} showsHorizontalScrollIndicator={false}
        initialScrollIndex={startIndex} getItemLayout={(_, i) => ({ length: width, offset: width * i, index: i })}
        // Swiping: when the page settles, its position tells which photo is shown.
        onMomentumScrollEnd={(e) => setIndex(Math.min(media.length - 1, Math.max(0, Math.round(e.nativeEvent.contentOffset.x / width))))}
        renderItem={({ item }) => <Image source={item.source} style={{ width, height }} resizeMode="contain" accessibilityLabel="Full size photo" />}
      />

      <View style={[styles.top, { paddingTop: insets.top }]}>
        <HeaderButton icon="arrow-left" label="Back to gallery" color="#FFFFFF" onPress={() => navigation.goBack()} />
        <View style={styles.texts}>
          <Text style={styles.sender}>{senderName(current.senderId)}</Text>
          <Text style={styles.date}>{formatFull(current.time)}</Text>
        </View>
        <Text style={styles.counter}>{index + 1} of {media.length}</Text>
      </View>

      {index > 0 && <Arrow side="left" onPress={() => goTo(index - 1)} />}
      {index < media.length - 1 && <Arrow side="right" onPress={() => goTo(index + 1)} />}

      {!!current.caption && (
        <View style={[styles.bottom, { paddingBottom: insets.bottom + 18 }]}>
          <Text style={styles.caption}>{current.caption}</Text>
        </View>
      )}
    </View>
  );
}

function Arrow({ side, onPress }: { side: 'left' | 'right'; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress} accessibilityRole="button" accessibilityLabel={side === 'left' ? 'Previous photo' : 'Next photo'}
      style={[styles.arrow, side === 'left' ? { left: 8 } : { right: 8 }]}
    >
      <Icon name={`chevron-${side}`} size={30} color="#FFFFFF" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000000' },
  top: { position: 'absolute', top: 0, left: 0, right: 0, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)', paddingHorizontal: 4, paddingBottom: 6 },
  texts: { flex: 1, paddingLeft: 8 },
  sender: { color: '#FFFFFF', fontSize: 17, fontWeight: '600' },
  date: { color: '#D0D0D0', fontSize: 13.5, marginTop: 1 },
  counter: { color: '#FFFFFF', fontSize: 15, paddingHorizontal: 14 },
  arrow: { position: 'absolute', top: '50%', marginTop: -23, width: 46, height: 46, borderRadius: 23, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' },
  bottom: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(0,0,0,0.5)', paddingTop: 14, paddingHorizontal: 18 },
  caption: { color: '#FFFFFF', fontSize: 16, lineHeight: 22 },
});
