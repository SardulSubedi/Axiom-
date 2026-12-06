import { BlurTargetView } from 'expo-blur';
import { router, useFocusEffect } from 'expo-router';
import { ArrowLeft, ArrowRight, ChevronRight, type LucideIcon } from 'lucide-react-native';
import { createContext, type ComponentRef, type ReactNode, type RefObject, useCallback, useContext, useRef, useState } from 'react';
import {
  Platform, Pressable, type PressableProps, ScrollView, StyleSheet, Text, type TextProps, View, type ViewStyle, useWindowDimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { icon, radius, size, space, type, useTheme } from './theme';

export type DockBlurTarget = RefObject<ComponentRef<typeof View> | null>;
export const DockTargetContext = createContext<((target: DockBlurTarget | null) => void) | null>(null);
export const dockHeight = (fontScale: number) => size.header + space.lg * Math.max(0, fontScale - 1);
export const dockMargin = space.md;

export function Copy({ variant = 'body', tone = 'ink', style, ...props }: TextProps & {
  variant?: keyof typeof type;
  tone?: keyof ReturnType<typeof useTheme>['colors'];
}) {
  const { colors } = useTheme();
  return <Text {...props} style={[type[variant], { color: colors[tone] }, style]} />;
}

export function Target({ style, ...props }: PressableProps) {
  const { colors, isDark } = useTheme();
  const [focused, setFocused] = useState(false);
  const focusRing = {
    outlineStyle: 'solid', outlineColor: colors.focus, outlineWidth: 2, outlineOffset: 2,
  } as ViewStyle;

  return (
    <Pressable
      accessibilityRole="button"
      android_ripple={{ color: isDark ? '#FFFFFF24' : '#0000001A' }}
      {...props}
      onFocus={(event) => {
        if (Platform.OS === 'web') {
          const target = event.target as unknown as HTMLElement;
          setFocused(target.matches(':focus-visible'));
        }
        props.onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        props.onBlur?.(event);
      }}
      style={(state) => [
        typeof style === 'function' ? style(state) : style,
        state.pressed && { opacity: 0.82 },
        focused && Platform.OS === 'web' && focusRing,
        props.disabled && { opacity: 0.52 },
      ]}
    />
  );
}

export function Button({ children, onPress, icon: Icon, arrow, disabled, secondary }: {
  children: string;
  onPress: () => void;
  icon?: LucideIcon;
  arrow?: boolean;
  disabled?: boolean;
  secondary?: boolean;
}) {
  const { colors } = useTheme();
  const tone = secondary ? 'secondary' : 'onPrimary';

  return (
    <Target
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      style={[
        styles.button,
        secondary
          ? { backgroundColor: colors.surface, borderColor: colors.outline }
          : { backgroundColor: colors.primary, borderColor: 'transparent' },
      ]}
    >
      {Icon && <Icon {...icon} color={colors[tone]} />}
      <Copy variant="title" tone={tone} style={styles.buttonLabel}>{children}</Copy>
      {arrow && (
        <ArrowRight {...icon} color={colors[tone]} />
      )}
    </Target>
  );
}

export function IconButton({ label, icon: Icon, onPress }: { label: string; icon: LucideIcon; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Target accessibilityLabel={label} onPress={onPress} style={[styles.iconButton, { backgroundColor: colors.surface, borderColor: colors.outline }]}>
      <Icon {...icon} color={colors.ink} />
    </Target>
  );
}

export function Screen({ children, header, detail, hideWebScrollIndicator }: {
  children: ReactNode;
  header?: ReactNode;
  detail?: boolean;
  hideWebScrollIndicator?: boolean;
}) {
  const { colors } = useTheme();
  const { bottom } = useSafeAreaInsets();
  const { width, fontScale } = useWindowDimensions();
  const compact = width < 360 && fontScale <= 1.25;
  const dockClearance = dockHeight(fontScale) + bottom + dockMargin + space.sm;
  const setBlurTarget = useContext(DockTargetContext);
  const blurTarget = useRef<ComponentRef<typeof View>>(null);
  const withBlurTarget = Platform.OS === 'android' && !detail && setBlurTarget !== null;
  const Shell = withBlurTarget ? BlurTargetView : View;

  useFocusEffect(useCallback(() => {
    if (!withBlurTarget || !setBlurTarget) return;
    setBlurTarget(blurTarget);
    return () => setBlurTarget(null);
  }, [setBlurTarget, withBlurTarget]));

  return (
    <Shell ref={withBlurTarget ? blurTarget : undefined} style={[styles.shell, { backgroundColor: colors.backdrop }]}>
      <SafeAreaView
        edges={detail ? ['top', 'bottom', 'left', 'right'] : ['top', 'left', 'right']}
        style={[styles.frame, { backgroundColor: colors.canvas }]}
      >
        {header}
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={Platform.OS === 'web' && hideWebScrollIndicator ? false : undefined}
          style={!detail && { marginBottom: dockClearance }}
          contentContainerStyle={[styles.scroll, {
            gap: compact ? space.md : space.lg,
            paddingBottom: space.lg,
          }]}
        >
          {children}
        </ScrollView>
      </SafeAreaView>
    </Shell>
  );
}

export function DetailHeader({ title, onBack = () => router.canGoBack() ? router.back() : router.replace('/') }: { title: string; onBack?: () => void }) {
  return (
    <TopBar>
      <IconButton label="Go back" icon={ArrowLeft} onPress={onBack} />
      <Copy variant="title" style={{ flex: 1 }}>{title}</Copy>
    </TopBar>
  );
}

export function TopBar({ children }: { children: ReactNode }) {
  return <View style={styles.topBar}>{children}</View>;
}

export function Section({ title, trailing, children }: { title: string; trailing?: ReactNode; children: ReactNode }) {
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <Copy variant="section" accessibilityRole="header" style={styles.sectionTitle}>{title}</Copy>
        {trailing}
      </View>
      {children}
    </View>
  );
}

export function PageTitle({ title, description }: { title: string; description: string }) {
  return (
    <View style={styles.intro}>
      <Copy variant="display" accessibilityRole="header">{title}</Copy>
      <Copy tone="muted">{description}</Copy>
    </View>
  );
}

export function Panel({ children, style, elevated }: { children: ReactNode; style?: ViewStyle; elevated?: boolean }) {
  const { colors, isDark } = useTheme();
  return (
    <View style={[
      styles.panel,
      { backgroundColor: colors.surface, borderColor: colors.outline },
      elevated && {
        backgroundColor: colors.hero,
        borderTopColor: colors.heroLine,
        boxShadow: isDark ? '0 8px 24px rgba(0, 0, 0, 0.32)' : '0 8px 24px rgba(0, 0, 0, 0.08)',
      },
      style,
    ]}>{children}</View>
  );
}

export function Row({ title, detail, icon: Icon, tone = 'secondary', fill = 'active', onPress, trailing }: {
  title: string;
  detail: string;
  icon: LucideIcon;
  tone?: keyof ReturnType<typeof useTheme>['colors'];
  fill?: keyof ReturnType<typeof useTheme>['colors'];
  onPress?: () => void;
  trailing?: ReactNode;
}) {
  const { colors } = useTheme();
  const content = (
    <>
      <View style={[styles.rowIcon, { backgroundColor: colors[fill] }]}>
        <Icon {...icon} color={colors[tone]} />
      </View>
      <View style={styles.rowText}>
        <Copy variant="title">{title}</Copy>
        <Copy variant="label" tone="muted">{detail}</Copy>
      </View>
      {trailing ?? (onPress && <ChevronRight color={colors.muted} size={16} strokeWidth={1.8} />)}
    </>
  );
  const style = [styles.row, { backgroundColor: colors.surface, borderColor: colors.outline }];

  return onPress ? <Target onPress={onPress} style={style}>{content}</Target> : <View style={style}>{content}</View>;
}

export function Options<T extends string | number>({ choices, selected, onSelect, columns }: {
  choices: { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
  columns?: 2 | 3;
}) {
  const { colors } = useTheme();
  return (
    <View accessibilityRole="radiogroup" style={styles.options}>
      {choices.map(({ value, label }) => {
        const active = value === selected;
        return (
          <Target
            key={value}
            onPress={() => onSelect(value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: active }}
            aria-checked={active}
            style={[
              styles.option,
              columns && { width: columns === 2 ? '48%' : '30%' },
              { borderColor: active ? colors.secondary : colors.outline, backgroundColor: active ? colors.active : colors.surface },
            ]}
          >
            <Copy variant="label" tone={active ? 'secondary' : 'ink'}>{label}</Copy>
          </Target>
        );
      })}
    </View>
  );
}

export function Meter({ value, total, label }: { value: number; total: number; label: string }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, now: value, max: total }}
      style={[styles.meter, { backgroundColor: colors.raised }]}
    >
      <View style={{ backgroundColor: colors.secondary, width: `${value / total * 100}%`, height: '100%' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { flex: 1, alignItems: 'center' },
  frame: { flex: 1, width: '100%', maxWidth: size.frame },
  scroll: { paddingHorizontal: space.md, paddingTop: space.md },
  intro: { gap: space.sm },
  topBar: { minHeight: size.header, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, paddingHorizontal: space.md },
  section: { gap: space.sm },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md },
  sectionTitle: { flexShrink: 1 },
  button: { minHeight: size.action, paddingHorizontal: space.md, paddingVertical: space.sm, borderRadius: radius.control, borderCurve: 'continuous', borderWidth: 1, alignItems: 'center', flexDirection: 'row', gap: space.sm },
  buttonLabel: { flex: 1 },
  iconButton: { width: size.touch, height: size.touch, borderRadius: radius.control, borderCurve: 'continuous', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  panel: { padding: space.md, borderWidth: 1, borderRadius: radius.panel, borderCurve: 'continuous', gap: space.md },
  row: { padding: space.sm, gap: space.sm, minHeight: size.header, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: radius.control, borderCurve: 'continuous' },
  rowIcon: { width: 40, height: 40, borderRadius: radius.small, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  rowText: { flex: 1 },
  meter: { borderRadius: 99, height: 6, overflow: 'hidden' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: space.sm },
  option: { minWidth: size.touch, minHeight: size.touch, justifyContent: 'center', alignItems: 'center', borderRadius: radius.control, borderCurve: 'continuous', borderWidth: 1, paddingHorizontal: space.md, paddingVertical: space.sm },
});
