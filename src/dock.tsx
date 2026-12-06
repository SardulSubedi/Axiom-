import { BlurView } from 'expo-blur';
import { BottomTabBar, type BottomTabBarProps } from 'expo-router/js-tabs';
import { createContext, type ReactNode, useContext, useEffect, useId, useLayoutEffect, useState } from 'react';
import { Animated, I18nManager, Platform, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { radius, space, useTheme } from './theme';
import { type DockBlurTarget, DockTargetContext } from './ui';

const BlurSourceContext = createContext<DockBlurTarget | null>(null);
const DockSelectionContext = createContext({ index: 0, count: 0 });
const useNativeDriver = Platform.OS !== 'web';

export function DockBlurProvider({ children }: { children: ReactNode }) {
  const [target, setTarget] = useState<DockBlurTarget | null>(null);
  return (
    <DockTargetContext.Provider value={setTarget}>
      <BlurSourceContext.Provider value={target}>{children}</BlurSourceContext.Provider>
    </DockTargetContext.Provider>
  );
}

export function renderDockBar(props: BottomTabBarProps) {
  return (
    <DockSelectionContext.Provider value={{ index: props.state.index, count: props.state.routes.length }}>
      <BottomTabBar {...props} />
    </DockSelectionContext.Provider>
  );
}

export function DockGlass({ reduceMotion }: { reduceMotion: boolean }) {
  const { colors, isDark } = useTheme();
  const target = useContext(BlurSourceContext);
  const { index, count } = useContext(DockSelectionContext);
  const [width, setWidth] = useState(0);

  return (
    <View style={styles.glass} onLayout={({ nativeEvent }) => setWidth(nativeEvent.layout.width)}>
      <BlurView
        blurTarget={target ?? undefined}
        blurMethod={target ? 'dimezisBlurViewSdk31Plus' : 'none'}
        tint={isDark ? 'dark' : 'light'}
        intensity={39}
        style={StyleSheet.absoluteFill}
      />
      <View style={[StyleSheet.absoluteFill, styles.tint, {
        backgroundColor: colors.glass,
        borderTopColor: colors.glassShine,
      }]} />
      {width > space.sm * 2 && count > 0 && (
        <DockLens index={index} count={count} width={width} reduceMotion={reduceMotion} />
      )}
    </View>
  );
}

function DockLens({ index, count, width, reduceMotion }: {
  index: number;
  count: number;
  width: number;
  reduceMotion: boolean;
}) {
  const { colors, isDark } = useTheme();
  const gradientId = useId();
  const [leading] = useState(() => new Animated.Value(index));
  const [trailing] = useState(() => new Animated.Value(index));
  const slotWidth = (width - space.sm * 2) / count;
  const lensWidth = Math.min(slotWidth * 0.94, 86);
  const step = I18nManager.isRTL ? -slotWidth : slotWidth;

  useLayoutEffect(() => {
    if (reduceMotion) {
      leading.setValue(index);
      trailing.setValue(index);
      return;
    }
    Animated.spring(leading, { toValue: index, stiffness: 470, damping: 36, mass: 0.82, useNativeDriver }).start();
    Animated.spring(trailing, { toValue: index, stiffness: 245, damping: 26, mass: 0.83, useNativeDriver }).start();
  }, [index, leading, reduceMotion, trailing]);

  useEffect(() => () => {
    leading.stopAnimation();
    trailing.stopAnimation();
  }, [leading, trailing]);

  // The second spring pulls the lens edge in the direction it came from and catches up at rest.
  const lag = Animated.subtract(trailing, leading);
  const center = Animated.add(leading, Animated.multiply(lag, 0.18));
  const lastIndex = Math.max(count - 1, 1);
  const translateX = center.interpolate({
    inputRange: [0, lastIndex], outputRange: [0, step * lastIndex], extrapolate: 'clamp',
  });
  const scaleX = lag.interpolate({ inputRange: [-1, 0, 1], outputRange: [1.25, 1, 1.25], extrapolate: 'clamp' });
  const scaleY = lag.interpolate({ inputRange: [-1, 0, 1], outputRange: [0.89, 1, 0.89], extrapolate: 'clamp' });

  return (
    <Animated.View style={[styles.lens, {
      start: space.sm + (slotWidth - lensWidth) / 2,
      width: lensWidth,
      borderColor: isDark ? '#DDF3A248' : '#4D612940',
      borderTopColor: isDark ? '#E9F4D07A' : '#FFFFFFE6',
      transform: reduceMotion ? [{ translateX: step * index }] : [{ translateX }, { scaleX }, { scaleY }],
    }]}>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id={gradientId} x1="10%" y1="0%" x2="85%" y2="100%">
            <Stop offset="0" stopColor={isDark ? '#F1FFD5' : colors.primary} stopOpacity={isDark ? 0.29 : 0.69} />
            <Stop offset="0.47" stopColor={colors.primary} stopOpacity={isDark ? 0.13 : 0.39} />
            <Stop offset="1" stopColor={isDark ? colors.primary : colors.focus} stopOpacity={isDark ? 0.05 : 0.11} />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${gradientId})`} />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  dock: {
    position: 'absolute', borderRadius: radius.panel, borderCurve: 'continuous', borderWidth: 1,
    backgroundColor: 'transparent', paddingHorizontal: space.sm,
    boxShadow: '0 7px 23px rgba(0, 0, 0, 0.16)',
  },
  glass: { flex: 1, overflow: 'hidden', borderRadius: radius.panel - 1, borderCurve: 'continuous' },
  tint: { borderRadius: radius.panel - 1, borderCurve: 'continuous', borderTopWidth: 1 },
  lens: {
    position: 'absolute', top: 4, bottom: 4, overflow: 'hidden', borderWidth: 1,
    borderRadius: radius.control + 2, borderCurve: 'continuous',
  },
});

export const dockStyle = styles.dock;
