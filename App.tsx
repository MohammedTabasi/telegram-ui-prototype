import React from 'react';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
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
      <NavigationContainer theme={navigationTheme}>
        <RootNavigator />
      </NavigationContainer>
    </ThemeTransition>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppProvider>
        <Root />
      </AppProvider>
    </SafeAreaProvider>
  );
}
