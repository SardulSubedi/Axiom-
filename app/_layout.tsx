import { Manrope_500Medium } from '@expo-google-fonts/manrope/500Medium';
import { Manrope_700Bold } from '@expo-google-fonts/manrope/700Bold';
import { Manrope_800ExtraBold } from '@expo-google-fonts/manrope/800ExtraBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PreviewProvider } from '../src/preview-state';
import { useReducedMotion } from '../src/reduced-motion';
import { ThemeProvider, useTheme } from '../src/theme';

export const unstable_settings = { initialRouteName: '(tabs)' };

function RootStack() {
  const { colors, isDark } = useTheme();
  const reduceMotion = useReducedMotion();
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, animation: reduceMotion ? 'none' : 'default', contentStyle: { backgroundColor: colors.backdrop } }} />
    </>
  );
}

export default function RootLayout() {
  const [loaded, error] = useFonts({ Manrope_500Medium, Manrope_700Bold, Manrope_800ExtraBold });

  if (!loaded && !error) return <View style={{ flex: 1, backgroundColor: '#000000' }} />;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <PreviewProvider>
          <RootStack />
        </PreviewProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
