import { Tabs } from 'expo-router';
import type { BottomTabNavigationOptions } from 'expo-router/js-tabs';
import { BookOpen, ChartNoAxesColumn, House, Swords, Zap, type LucideIcon } from 'lucide-react-native';
import { Easing, I18nManager, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { DockBlurProvider, DockGlass, dockStyle, renderDockBar } from '../../src/dock';
import { useReducedMotion } from '../../src/reduced-motion';
import { icon, size, space, type, useTheme } from '../../src/theme';
import { dockHeight, dockMargin } from '../../src/ui';

const tabs: { name: string; title: string; icon: LucideIcon }[] = [
  { name: 'index', title: 'Home', icon: House },
  { name: 'learn', title: 'Learn', icon: BookOpen },
  { name: 'train', title: 'Train', icon: Zap },
  { name: 'arena', title: 'Arena', icon: Swords },
  { name: 'progress', title: 'Progress', icon: ChartNoAxesColumn },
];

const sceneTransition: BottomTabNavigationOptions['transitionSpec'] = {
  animation: 'timing',
  config: { duration: 240, easing: Easing.bezier(0.22, 0.72, 0.23, 1) },
};

const interpolateScene: NonNullable<BottomTabNavigationOptions['sceneStyleInterpolator']> = ({ current: { progress } }) => {
  const shift = I18nManager.isRTL ? -14 : 14;
  return {
    sceneStyle: {
      opacity: progress.interpolate({ inputRange: [-1, -0.5, 0, 0.5, 1], outputRange: [0.62, 0.88, 1, 0.88, 0.62] }),
      transform: [{ translateX: progress.interpolate({ inputRange: [-1, 0, 1], outputRange: [-shift, 0, shift] }) }],
    },
  };
};

export default function TabLayout() {
  const { colors } = useTheme();
  const { bottom, left, right } = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const usableWidth = width - left - right;
  const dockWidth = Math.max(0, Math.min(size.frame, usableWidth) - space.md * 2);
  const dockInset = (usableWidth - dockWidth) / 2;
  const labelWidth = (dockWidth - space.sm * 2) / tabs.length;
  // Keep the longest label visible in each of the five equal-width slots.
  const labelFontSize = Math.max(1, Math.min(
    usableWidth < 360 ? 10 : type.small.fontSize,
    labelWidth / (5.6 * Math.max(1, fontScale)),
  ));

  return (
    <DockBlurProvider>
      <Tabs
        backBehavior="initialRoute"
        tabBar={renderDockBar}
        safeAreaInsets={{ bottom: 0 }}
        screenOptions={{
          headerShown: false,
          animation: reduceMotion ? 'none' : 'shift',
          sceneStyleInterpolator: reduceMotion ? undefined : interpolateScene,
          transitionSpec: reduceMotion ? undefined : sceneTransition,
          sceneStyle: { backgroundColor: colors.backdrop },
          tabBarActiveTintColor: colors.focus,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabelPosition: 'below-icon',
          tabBarLabelStyle: { ...type.small, fontSize: labelFontSize, marginTop: 2 },
          tabBarStyle: [dockStyle, {
            width: dockWidth,
            start: dockInset + (I18nManager.isRTL ? right : left),
            end: dockInset + (I18nManager.isRTL ? left : right),
            bottom: bottom + dockMargin,
            height: dockHeight(fontScale), borderColor: colors.glassEdge, borderTopColor: colors.glassEdge,
          }],
          tabBarBackground: () => <DockGlass reduceMotion={reduceMotion} />,
          tabBarItemStyle: { paddingVertical: 5 },
        }}
      >
        {tabs.map(({ name, title, icon: Icon }) => (
          <Tabs.Screen key={name} name={name} options={{
            title,
            tabBarIcon: ({ color }) => <Icon {...icon} size={22} color={color} />,
          }} />
        ))}
      </Tabs>
    </DockBlurProvider>
  );
}
