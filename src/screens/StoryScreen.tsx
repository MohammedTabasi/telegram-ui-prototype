import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, BackHandler, Easing, Image, Keyboard, KeyboardAvoidingView, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../components/Avatar';
import { Icon, Ionicon } from '../components/Icon';
import { useNotice } from '../components/Notice';
import { storyCenter } from '../components/Stories';
import { RING_AVATAR } from '../components/StoryRing';
import { SystemBars } from '../components/SystemBars';
import { stories } from '../data/folders';
import type { ScreenProps } from '../navigation/types';
import { chatIdentity, findChat, useApp } from '../state/AppContext';
import { formatFull } from '../utils/format';
import { useKeyboardVisible } from '../utils/useKeyboardVisible';

const OPEN_TIME = 300;
const PART_TIME = 5000;
/** Only for the look: the photos are local, but the real app has to download them first. */
const LOADING_TIME = 1000;
const BAND_TIME = 1200;

const REPLY_BAR = 62;
const RADIUS = 10;
const SMALL_AVATAR = 32;
/** Center of the avatar inside the card. */
const AVATAR_X = 28;
const AVATAR_Y = 36;
/** Width of the card at the start, when it is still hidden behind the avatar. */
const FIRST_WIDTH = 26;

type Part = (typeof stories)[number]['parts'][number];

/** Parts that were opened since the app started. They need no loading a second time. */
const loaded = new Set<string>();

/**
 * Full-screen stories. The card grows out of the ring in the chat list and shrinks back
 * into it. Not one of the 20 required screens.
 */
export function StoryScreen({ navigation, route }: ScreenProps<'Story'>) {
  const { chats, seenParts, likedParts, dispatch, sendMessage } = useApp();
  const notice = useNotice();
  const insets = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();
  const latestFrame = useSafeAreaFrame();
  // The size stays the same when the keyboard opens.
  const [frame] = useState(latestFrame);
  const firstNew = (person: number) => Math.max(0, stories[person].parts.findIndex((p) => !seenParts.includes(p.id)));
  const [{ person, index }, setPlace] = useState(() => ({ person: route.params.index, index: firstNew(route.params.index) }));
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState(false);

  const story = stories[person];
  const part: Part = story.parts[index];
  const chat = findChat(chats, story.chatId);
  const { name, photo } = chatIdentity(chat);
  const liked = likedParts.includes(part.id);

  /** 0 = round avatar in the chat list, 1 = full screen. */
  const [grow] = useState(() => new Animated.Value(0));
  const [pull] = useState(() => new Animated.Value(0));
  // A new value for every part, so its line never starts with the length of the last one.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const progress = useMemo(() => new Animated.Value(0), [part.id]);
  /** Everything that pauses the story right now. */
  const holds = useRef(new Set<'finger' | 'pull' | 'typing' | 'closing'>()).current;
  const done = useRef(0);
  const ready = useRef(false);

  const close = useCallback(() => {
    if (holds.has('closing')) return;
    holds.add('closing');
    progress.stopAnimation();
    Keyboard.dismiss();
    const back = (value: Animated.Value) => Animated.timing(value, { toValue: 0, duration: OPEN_TIME, easing: Easing.inOut(Easing.cubic), useNativeDriver: true });
    Animated.parallel([back(grow), back(pull)]).start(() => navigation.goBack());
  }, [grow, holds, navigation, progress, pull]);

  const next = () => {
    if (index + 1 < story.parts.length) setPlace({ person, index: index + 1 });
    else if (person + 1 < stories.length) setPlace({ person: person + 1, index: firstNew(person + 1) });
    else close();
  };
  const previous = () => {
    if (index > 0) setPlace({ person, index: index - 1 });
    else if (person > 0) setPlace({ person: person - 1, index: stories[person - 1].parts.length - 1 });
    else {
      progress.setValue(0);
      done.current = 0;
      play();
    }
  };
  const live = useRef(next);
  live.current = next;

  const play = () => {
    if (!ready.current || holds.size > 0) return;
    Animated.timing(progress, { toValue: 1, duration: PART_TIME * (1 - done.current), easing: Easing.linear, useNativeDriver: true })
      .start(({ finished }) => { if (finished) live.current(); });
  };
  const hold = (reason: 'finger' | 'pull' | 'typing') => {
    if (holds.size === 0) progress.stopAnimation((value) => { done.current = value; });
    holds.add(reason);
  };
  const release = (reason: 'finger' | 'pull' | 'typing') => {
    if (holds.delete(reason)) play();
  };

  useEffect(() => {
    Animated.timing(grow, { toValue: 1, duration: OPEN_TIME, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [grow]);
  useEffect(() => {
    setSent(false);
    return () => {
      progress.stopAnimation();
      ready.current = false;
      done.current = 0;
    };
  }, [progress]);
  // Android Back plays the closing animation too.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => { close(); return true; });
    return () => subscription.remove();
  }, [close]);

  const swipeDown = usePanGesture({
    activeOffsetY: 14, failOffsetX: [-30, 30], maxPointers: 1, disableReanimated: true, runOnJS: true,
    onActivate: () => hold('pull'),
    onUpdate: (e) => { if (!holds.has('closing')) pull.setValue(Math.max(0, e.translationY)); },
    onDeactivate: (e) => {
      if (!e.canceled && (e.translationY > 110 || (e.translationY > 20 && e.velocityY > 700))) return close();
      Animated.spring(pull, { toValue: 0, stiffness: 320, damping: 36, mass: 1, useNativeDriver: true }).start();
      release('pull');
    },
  });

  const { width } = frame;
  const cardTop = insets.top + 2;
  const height = frame.height - cardTop - REPLY_BAR - insets.bottom;
  const ring = storyCenter(person, width, route.params.top);
  const between = (from: number, to: number) => grow.interpolate({ inputRange: [0, 1], outputRange: [from, to] });
  const first = FIRST_WIDTH / width;

  const zone = (go: () => void) => ({
    onPressIn: () => hold('finger'),
    onPressOut: () => release('finger'),
    onPress: () => (holds.has('typing') ? Keyboard.dismiss() : go()),
    // A long touch only pauses.
    onLongPress: () => {},
    delayLongPress: 250,
  });
  const send = () => {
    if (!draft.trim()) return;
    sendMessage(story.chatId, draft.trim());
    setDraft('');
    setSent(true);
    Keyboard.dismiss();
  };

  return (
    <GestureDetector gesture={swipeDown} touchAction="none">
      <View style={styles.page}>
        <SystemBars dark color="#000000" />
        <Animated.View
          style={[StyleSheet.absoluteFill, styles.black, {
            opacity: Animated.multiply(grow, pull.interpolate({ inputRange: [0, height], outputRange: [1, 0.3], extrapolate: 'clamp' })),
          }]}
        />
        <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateY: pull }] }]}>
          {/* Grows from a point behind the avatar. The reply bar grows with the card. */}
          <Animated.View
            testID="story" style={[StyleSheet.absoluteFill, {
              transformOrigin: 'top left',
              transform: [
                { translateX: between(ring.x - FIRST_WIDTH / 2, 0) },
                { translateY: between(ring.y - first * (cardTop + height / 2), 0) },
                { scale: between(first, 1) },
              ],
            }]}
          >
            <RoundStart grow={grow} style={{ position: 'absolute', top: cardTop, width, height }}>
              <View style={[styles.card, { width, height }]}>
                <StoryPhoto
                  key={part.id} part={part} width={width} height={height}
                  onShown={() => {
                    dispatch({ type: 'seePart', partId: part.id });
                    ready.current = true;
                    play();
                  }}
                />
                <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0.45)', 'rgba(0,0,0,0)']} style={styles.shade} />
                <View style={styles.zones}>
                  <Pressable style={styles.left} {...zone(previous)} accessibilityRole="button" accessibilityLabel="Previous story" />
                  <Pressable style={styles.right} {...zone(next)} accessibilityRole="button" accessibilityLabel="Next story" />
                </View>
                <Lines count={story.parts.length} index={index} progress={progress} width={width} />
                <View style={styles.header} pointerEvents="box-none">
                  <View style={styles.who} pointerEvents="none">
                    <View style={styles.nameLine}>
                      <Text numberOfLines={1} style={styles.name}>{name}</Text>
                      {chat.type === 'channel' && !chat.owned && <Icon name="check-decagram" size={15} color="#FFFFFF" />}
                    </View>
                    <Text numberOfLines={1} style={styles.date}>{formatFull(part.time)}</Text>
                  </View>
                  <Pressable onPress={notice} hitSlop={4} accessibilityRole="button" accessibilityLabel="Story sound" style={styles.tool}>
                    <Ionicon name="volume-medium-outline" size={25} color="#FFFFFF" />
                  </Pressable>
                  <Pressable onPress={notice} hitSlop={4} accessibilityRole="button" accessibilityLabel="Story options" style={styles.tool}>
                    <Icon name="dots-vertical" size={25} color="#FFFFFF" />
                  </Pressable>
                </View>
              </View>
            </RoundStart>

            <KeyboardAvoidingView behavior="padding" pointerEvents="box-none" style={[StyleSheet.absoluteFill, styles.bottom]}>
              <View style={[styles.bar, keyboardVisible ? styles.black : { marginBottom: insets.bottom }]}>
                {chat.type === 'channel' ? <Text style={styles.noReply}>You can't reply to this story</Text> : (
                  <TextInput
                    value={draft} onChangeText={setDraft} onFocus={() => hold('typing')} onBlur={() => release('typing')} onSubmitEditing={send}
                    placeholder={sent ? 'Reply sent' : 'Reply privately...'} placeholderTextColor="#8C8C8C" accessibilityLabel="Reply privately" returnKeyType="send"
                    cursorColor="#FFFFFF" keyboardAppearance="dark" style={styles.input}
                  />
                )}
                {draft.trim() ? (
                  <Pressable onPress={send} accessibilityRole="button" accessibilityLabel="Send reply" style={styles.tool}>
                    <Icon name="send" size={25} color="#FFFFFF" />
                  </Pressable>
                ) : (
                  <>
                    <Pressable onPress={notice} accessibilityRole="button" accessibilityLabel="Share story" style={styles.tool}>
                      <Ionicon name="arrow-redo-outline" size={26} color="#FFFFFF" />
                    </Pressable>
                    <Pressable
                      onPress={() => dispatch({ type: 'toggleLike', partId: part.id })} accessibilityRole="button" accessibilityLabel="Like story"
                      accessibilityState={{ selected: liked }} aria-pressed={liked} style={styles.tool}
                    >
                      <Icon name={liked ? 'heart' : 'heart-outline'} size={27} color={liked ? '#FF3B4E' : '#FFFFFF'} />
                    </Pressable>
                  </>
                )}
              </View>
            </KeyboardAvoidingView>
          </Animated.View>

          {/* One avatar for the whole way, from the ring to the top left of the card. */}
          <Animated.View
            pointerEvents="none" testID="story-avatar"
            style={[styles.avatar, {
              transform: [
                { translateX: between(ring.x - RING_AVATAR / 2, AVATAR_X - RING_AVATAR / 2) },
                { translateY: between(ring.y - RING_AVATAR / 2, cardTop + AVATAR_Y - RING_AVATAR / 2) },
                { scale: between(1, SMALL_AVATAR / RING_AVATAR) },
              ],
            }]}
          >
            <Avatar id={story.chatId} name={name} photo={photo} size={RING_AVATAR} />
          </Animated.View>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

/**
 * Makes the small card round at the start. A corner radius cannot be animated on the
 * native side, so a very round frame gets larger until its corners are outside the card.
 * The content shrinks by the same amount and keeps its size.
 */
function RoundStart({ grow, style, children }: { grow: Animated.Value; style: { width: number; height: number; position: 'absolute'; top: number }; children: React.ReactNode }) {
  const frame = useMemo(() => grow.interpolate({ inputRange: [0, 0.2, 0.55, 1], outputRange: [1, 1.24, 1.42, 1.42] }), [grow]);
  const content = useMemo(() => Animated.divide(1, frame), [frame]);
  return (
    <Animated.View style={[style, { borderRadius: style.width / 2, overflow: 'hidden', transform: [{ scale: frame }] }]}>
      <Animated.View style={{ transform: [{ scale: content }] }}>{children}</Animated.View>
    </Animated.View>
  );
}

/** The photo of one part. The first time it is blurred for a moment, as if it was still loading. */
function StoryPhoto({ part, width, height, onShown }: { part: Part; width: number; height: number; onShown: () => void }) {
  const [loading, setLoading] = useState(() => !loaded.has(part.id));
  const [sharp] = useState(() => new Animated.Value(loading ? 0 : 1));
  const [band] = useState(() => new Animated.Value(0));
  const shown = useRef(onShown);
  shown.current = onShown;

  useEffect(() => {
    if (!loading) {
      shown.current();
      return;
    }
    const sweep = Animated.loop(Animated.timing(band, { toValue: 1, duration: BAND_TIME, easing: Easing.linear, useNativeDriver: true }));
    sweep.start();
    const timer = setTimeout(() => {
      Animated.timing(sharp, { toValue: 1, duration: 200, useNativeDriver: true }).start(({ finished }) => {
        if (!finished) return;
        loaded.add(part.id);
        setLoading(false);
      });
    }, LOADING_TIME);
    return () => {
      sweep.stop();
      sharp.stopAnimation();
      clearTimeout(timer);
    };
  }, [band, loading, part.id, sharp]);

  // Blurred at a tenth of its size and then enlarged: that is stronger than any blur
  // radius, and cheaper. A little larger than the card, because the blur fades at its edges.
  const small = { width: width / 10, height: height / 10 };
  return (
    <>
      {loading && (
        <>
          <View style={[StyleSheet.absoluteFill, styles.center]}>
            <Image source={part.photo} blurRadius={5} resizeMethod="resize" fadeDuration={0} style={[small, { transform: [{ scale: 12.5 }] }]} />
          </View>
          <Animated.View
            style={[styles.band, { width: width * 0.8, transform: [{ translateX: band.interpolate({ inputRange: [0, 1], outputRange: [-width * 0.8, width] }) }] }]}
          >
            <LinearGradient
              colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.17)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </>
      )}
      <Animated.Image source={part.photo} fadeDuration={0} style={{ position: 'absolute', width, height, opacity: sharp }} resizeMode="cover" />
      {loading && (
        <Animated.View
          pointerEvents="none"
          style={[StyleSheet.absoluteFill, styles.edge, { opacity: band.interpolate({ inputRange: [0, 0.2, 0.5, 0.8, 1], outputRange: [0, 0.35, 1, 0.35, 0] }) }]}
        />
      )}
    </>
  );
}

/** One line per part: full after it was watched, filling up while it is shown. */
function Lines({ count, index, progress, width }: { count: number; index: number; progress: Animated.Value; width: number }) {
  const line = (width - 12 - 4 * (count - 1)) / count;
  return (
    <View style={styles.lines} pointerEvents="none">
      {Array.from({ length: count }, (_, i) => (
        <View key={i} testID="story-line" style={[styles.line, { width: line }]}>
          {i < index && <View style={styles.fill} />}
          {i === index && <Animated.View style={[styles.fill, { transform: [{ translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [-line, 0] }) }] }]} />}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, overflow: 'hidden' },
  black: { backgroundColor: '#000000' },
  center: { alignItems: 'center', justifyContent: 'center' },
  card: { borderRadius: RADIUS, overflow: 'hidden', backgroundColor: '#1A1A1C' },
  shade: { position: 'absolute', top: 0, left: 0, right: 0, height: 110 },
  zones: { ...StyleSheet.absoluteFill, flexDirection: 'row' },
  left: { flex: 1 },
  right: { flex: 2 },
  lines: { position: 'absolute', top: 7, left: 6, flexDirection: 'row', gap: 4 },
  line: { height: 2, borderRadius: 1, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.38)' },
  fill: { height: 2, borderRadius: 1, backgroundColor: '#FFFFFF' },
  header: { position: 'absolute', top: AVATAR_Y - 22, left: AVATAR_X + SMALL_AVATAR / 2 + 10, right: 4, height: 44, flexDirection: 'row', alignItems: 'center' },
  who: { flex: 1, gap: 1 },
  nameLine: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  name: { color: '#FFFFFF', fontSize: 15, fontWeight: '600', flexShrink: 1 },
  date: { color: 'rgba(255,255,255,0.88)', fontSize: 12.5 },
  tool: { width: 42, height: 44, alignItems: 'center', justifyContent: 'center' },
  avatar: { position: 'absolute', top: 0, left: 0 },
  band: { position: 'absolute', top: 0, bottom: 0, left: 0 },
  edge: { borderRadius: RADIUS, borderWidth: 1, borderColor: 'rgba(255,255,255,0.45)' },
  bottom: { justifyContent: 'flex-end' },
  bar: { height: REPLY_BAR, flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 6 },
  noReply: { flex: 1, color: '#8C8C8C', fontSize: 15 },
  input: {
    flex: 1, height: 42, borderRadius: 21, paddingHorizontal: 16, paddingVertical: 0, marginRight: 4,
    backgroundColor: '#1E1E20', color: '#FFFFFF', fontSize: 15.5, outlineWidth: 0, outlineStyle: 'solid',
  },
});
