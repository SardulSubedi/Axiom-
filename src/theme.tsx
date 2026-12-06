import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { View, useColorScheme } from 'react-native';

const dark = {
  canvas: '#000000', backdrop: '#000000', surface: '#101010', raised: '#1C1C1C',
  outline: '#303030', ink: '#F8F8F8', muted: '#B8B8B8',
  primary: '#DDF3A2', onPrimary: '#202A15', focus: '#DDF3A2',
  secondary: '#DEDEDE', active: '#252525',
  glass: '#191919D9', glassEdge: '#474747', glassShine: '#FFFFFF26',
  hero: '#161616', heroLine: '#424242',
  error: '#F4F4F4', errorFill: '#2D2D2D',
};

const light: typeof dark = {
  canvas: '#FFFFFF', backdrop: '#FFFFFF', surface: '#F5F5F5', raised: '#EBEBEB',
  outline: '#DEDEDE', ink: '#121212', muted: '#454545',
  primary: '#DDF3A2', onPrimary: '#202A15', focus: '#4D6129',
  secondary: '#383838', active: '#E7E7E7',
  glass: '#FAFAFADE', glassEdge: '#D7D7D7', glassShine: '#FFFFFFF2',
  hero: '#F8F8F8', heroLine: '#DEDEDE',
  error: '#242424', errorFill: '#E7E7E7',
};

export type ThemeMode = 'dark' | 'light' | 'system';
type Theme = {
  colors: typeof dark;
  isDark: boolean;
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
};

const ThemeContext = createContext<Theme | null>(null);
const storageKey = 'axiom.appearance.v1';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setMode] = useState<ThemeMode | null>(null);
  const writes = useRef(Promise.resolve());

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(storageKey).then((value) => {
      if (mounted) setMode(value === 'light' || value === 'system' ? value : 'dark');
    }).catch(() => {
      if (mounted) setMode('dark');
    });
    return () => { mounted = false; };
  }, []);

  function updateMode(value: ThemeMode) {
    setMode(value);
    writes.current = writes.current.then(() => AsyncStorage.setItem(storageKey, value)).catch(() => {});
  }

  if (!mode) return <View style={{ flex: 1, backgroundColor: dark.canvas }} />;
  const isDark = mode === 'dark' || (mode === 'system' && systemScheme !== 'light');

  return (
    <ThemeContext.Provider value={{ colors: isDark ? dark : light, isDark, mode, setMode: updateMode }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('ThemeProvider is missing');
  return theme;
}

export const type = {
  display: { fontFamily: 'Manrope_800ExtraBold', fontSize: 41, lineHeight: 50, letterSpacing: -1.65 },
  headline: { fontFamily: 'Manrope_800ExtraBold', fontSize: 32, lineHeight: 40, letterSpacing: -1.05 },
  section: { fontFamily: 'Manrope_800ExtraBold', fontSize: 22, lineHeight: 29, letterSpacing: -0.65 },
  title: { fontFamily: 'Manrope_800ExtraBold', fontSize: 16, lineHeight: 23, letterSpacing: -0.25 },
  body: { fontFamily: 'Manrope_500Medium', fontSize: 15, lineHeight: 23 },
  label: { fontFamily: 'Manrope_700Bold', fontSize: 13, lineHeight: 19 },
  small: { fontFamily: 'Manrope_700Bold', fontSize: 11, lineHeight: 16 },
} as const;

export const space = { sm: 8, md: 16, lg: 24 } as const;
export const radius = { small: 12, control: 16, panel: 24 } as const;
export const size = { touch: 48, action: 52, header: 64, frame: 560 } as const;
export const icon = { size: 24, strokeWidth: 1.8 } as const;
