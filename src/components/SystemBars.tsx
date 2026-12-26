/**
 * The Android bars at the top and bottom of the screen: color of their icons, and the
 * window behind the app. The app itself is drawn behind both bars.
 */
import React, { useEffect, useRef } from 'react';
import { Appearance, Platform, StatusBar } from 'react-native';
import { isRunningInExpoGo } from 'expo';
import { NavigationBar } from 'expo-navigation-bar';
import * as SystemUI from 'expo-system-ui';
import { EdgeInsets, SafeAreaInsetsContext, SafeAreaProvider } from 'react-native-safe-area-context';

type Look = {
  dark: boolean;
  /** Page color. It is only visible where a phone does not let the app draw behind the buttons. */
  color: string;
};

/** The last one wins: a dark screen over a light app sets its own look and gives it back when it closes. */
const stack: Look[] = [];

function apply() {
  const look = stack[stack.length - 1];
  if (!look) return;
  // Not the <StatusBar> component: that one also sends "not hidden", and in Expo Go on
  // Android 11 to 14 React Native then stops drawing the app behind the bars.
  StatusBar.setBarStyle(look.dark ? 'light-content' : 'dark-content');
  if (Platform.OS === 'android') {
    // In Expo Go, setStyle seems to bring back the light strip behind the system buttons.
    // There the look of the whole app is set instead, and Android colors the bar from that.
    if (isRunningInExpoGo()) Appearance.setColorScheme(look.dark ? 'dark' : 'light');
    else NavigationBar.setStyle(look.dark ? 'light' : 'dark');
  }
  SystemUI.setBackgroundColorAsync(look.color).catch(() => {});
}

export function SystemBars({ dark, color }: Look) {
  const look = useRef<Look>({ dark, color }).current;
  useEffect(() => {
    stack.push(look);
    return () => {
      stack.splice(stack.indexOf(look), 1);
      apply();
    };
  }, [look]);
  useEffect(() => {
    look.dark = dark;
    look.color = color;
    apply();
  }, [look, dark, color]);
  return null;
}

/**
 * Safe area inside a <Modal>. A modal is a window of its own, and in Expo Go that window
 * can start below the status bar while the app starts above it.
 */
export function ModalArea({ children }: { children: (insets: EdgeInsets) => React.ReactNode }) {
  return (
    <SafeAreaProvider>
      <SafeAreaInsetsContext.Consumer>{(insets) => insets && children(insets)}</SafeAreaInsetsContext.Consumer>
    </SafeAreaProvider>
  );
}
