import React from 'react';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MenuProvider } from './src/components/Menu';
import { NoticeProvider } from './src/components/Notice';
import { SystemBars } from './src/components/SystemBars';
import { RootNavigator } from './src/navigation/RootNavigator';
import { AppProvider, useTheme } from './src/state/AppContext';
import { ThemeTransition } from './src/theme/ThemeTransition';

function Root() {
  const theme = useTheme();
  const base = theme.dark ? DarkTheme : DefaultTheme;
  // Matching background prevents a white flash between dark screens.
  const navigationTheme = { ...base, colors: { ...base.colors, primary: theme.accent, background: theme.background } };
  return (
    <ThemeTransition>
      <SystemBars dark={theme.dark} color={theme.background} />
      <NoticeProvider>
        <NavigationContainer theme={navigationTheme}>
          <RootNavigator />
        </NavigationContainer>
      </NoticeProvider>
    </ThemeTransition>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <MenuProvider>
          <GestureHandlerRootView style={{ flex: 1 }}>
            <Root />
          </GestureHandlerRootView>
        </MenuProvider>
      </AppProvider>
    </SafeAreaProvider>
  );
}
