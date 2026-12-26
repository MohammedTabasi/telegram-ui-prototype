import { useRef } from 'react';
import { Animated, Easing } from 'react-native';
import { usePanGesture } from 'react-native-gesture-handler';

/** Time a page takes to slide in after a tap. */
export const SLIDE_TIME = 250;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Pages that lie side by side, one per whole number. `position` is the place that is on
 * screen, so 1.5 shows half of page 1 and half of page 2. Pages, pills and colors all
 * read this one value, which keeps them in step with the finger.
 */
export function createSlider() {
  const position = new Animated.Value(0);
  let now = 0;
  let from = 0;
  let limits = [0, 0];
  position.addListener(({ value }) => { now = value; });
  return {
    position,
    /** The position on screen, also in the middle of a slide. */
    now: () => now,
    slideTo(place: number, onEnd?: () => void) {
      Animated.timing(position, { toValue: place, duration: SLIDE_TIME, easing: Easing.out(Easing.cubic), useNativeDriver: true })
        .start(({ finished }) => { if (finished) { now = place; onEnd?.(); } });
    },
    /** A finger takes over, also from a slide that is still running. */
    grab(min: number, max: number) {
      position.stopAnimation();
      from = now;
      limits = [min, max];
    },
    /** `pages`: distance of the finger, in page widths. Returns the part that goes past the limits. */
    drag(pages: number) {
      const place = clamp(from + pages, limits[0], limits[1]);
      position.setValue(place);
      return from + pages - place;
    },
    /**
     * The place to go to when the finger lets go of the page at `rest`. A short or slow
     * swipe returns. Counts the way of the finger, so quick swipes one after the other
     * each move one page, even if the last slide is still running.
     */
    choose(rest: number, speed: number) {
      const moved = now - from;
      const side = Math.sign(moved);
      const far = Math.abs(moved) > 0.5 && speed * side > -0.6;
      const fast = Math.abs(moved) > 0.04 && speed * side > 0.75;
      return far || fast ? clamp(rest + side, limits[0], limits[1]) : rest;
    },
    /** Goes on with the speed of the finger. */
    settle(place: number, speed: number, onEnd?: () => void) {
      Animated.spring(position, {
        toValue: place, velocity: now === place ? 0 : speed, stiffness: 320, damping: 36, mass: 1, overshootClamping: true,
        restDisplacementThreshold: 0.002, restSpeedThreshold: 0.02, useNativeDriver: true,
      }).start(({ finished }) => { if (finished) { now = place; onEnd?.(); } });
    },
  };
}
export type Slider = ReturnType<typeof createSlider>;

type Swipe = {
  /** A finger touches the page. Nothing moves yet. */
  touch?: () => void;
  start: () => void;
  /** Distance in page widths. Positive when the finger moves left, to the next page. */
  move: (pages: number) => void;
  /** Speed in page widths per second. A canceled swipe has no speed. */
  end: (speed: number) => void;
};

/** After this time without movement, the finger counts as resting. */
const REST_TIME = 100;

/** A sideways swipe. Vertical movement belongs to the list. */
export function useSwipe(width: number, { touch, start, move, end }: Swipe) {
  const movedAt = useRef(0);
  return usePanGesture({
    activeOffsetX: [-12, 12], failOffsetY: [-12, 12], maxPointers: 1, disableReanimated: true, runOnJS: true,
    onBegin: touch,
    onActivate: start,
    // The way is counted from the point where the swipe was recognized, so the page does not jump.
    onUpdate: (e) => { movedAt.current = Date.now(); move(-e.translationX / width); },
    // In a browser the library still reports the old speed when the finger stops and then lifts.
    onDeactivate: (e) => end(e.canceled || Date.now() - movedAt.current > REST_TIME ? 0 : -e.velocityX / width),
  });
}
