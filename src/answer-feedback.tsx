import { BookOpen, Check, X } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import type { Attempt } from './progress-model';
import { useReducedMotion } from './reduced-motion';
import { icon, radius, space, useTheme } from './theme';
import { Button, Copy } from './ui';

const outcomes = {
  correct: { title: 'Correct', Icon: Check },
  incorrect: { title: 'Incorrect', Icon: X },
  checked: { title: 'Compare your reasoning', Icon: BookOpen },
};

const gradingColors = {
  dark: {
    correct: { fill: '#172214', edge: '#4D6129', accent: '#DDF3A2', onAccent: '#202A15' },
    incorrect: { fill: '#2B191C', edge: '#84474A', accent: '#FFB6AD', onAccent: '#3A2023' },
  },
  light: {
    correct: { fill: '#F0F7E3', edge: '#ABBF8B', accent: '#334913', onAccent: '#F0F7E3' },
    incorrect: { fill: '#FFF0EE', edge: '#DDADA7', accent: '#8D2E24', onAccent: '#FFF0EE' },
  },
};

type FeedbackOutcome = keyof typeof outcomes;

function OutcomeMark({ outcome, background, foreground, reduceMotion }: {
  outcome: FeedbackOutcome;
  background: string;
  foreground: string;
  reduceMotion: boolean;
}) {
  const { Icon } = outcomes[outcome];
  const [motion] = useState(() => new Animated.Value(1));

  useEffect(() => {
    if (reduceMotion || outcome === 'checked') {
      motion.setValue(1);
      return;
    }
    motion.setValue(0);
    const animation = Animated.timing(motion, {
      duration: 225, easing: Easing.out(Easing.quad), toValue: 1, useNativeDriver: Platform.OS !== 'web',
    });
    animation.start();
    return () => animation.stop();
  }, [motion, outcome, reduceMotion]);

  const transform = outcome === 'correct'
    ? [{ scale: motion.interpolate({ inputRange: [0, 0.55, 1], outputRange: [0.88, 1.08, 1] }) }]
    : [{ translateX: motion.interpolate({ inputRange: [0, 0.28, 0.58, 1], outputRange: [0, -3, 2, 0] }) }];

  return (
    <Animated.View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      aria-hidden
      style={[styles.mark, { backgroundColor: background }, !reduceMotion && outcome !== 'checked' && { transform }]}
    >
      <Icon size={icon.size} strokeWidth={2.4} color={foreground} />
    </Animated.View>
  );
}

export function AnswerFeedback({ attempt, nextLabel, onNext }: {
  attempt: Attempt | null;
  nextLabel: string;
  onNext: () => void;
}) {
  const { colors, isDark } = useTheme();
  const reduceMotion = useReducedMotion();
  const outcome = attempt?.outcome === 'skipped' ? undefined : attempt?.outcome;
  const title = outcome ? outcomes[outcome].title : '';

  useEffect(() => {
    if (title && Platform.OS !== 'web') AccessibilityInfo.announceForAccessibility(title);
  }, [title]);

  const palette = outcome && outcome !== 'checked' ? gradingColors[isDark ? 'dark' : 'light'][outcome] : {
    fill: colors.surface, edge: colors.outline, accent: colors.ink, onAccent: colors.surface,
  };

  return <>
    {Platform.OS === 'web' && <View role="status" aria-live="polite" aria-atomic style={styles.announcement}><Copy>{title}</Copy></View>}
    {attempt && outcome && <View style={styles.group}>
      <View style={[styles.panel, { backgroundColor: palette.fill, borderColor: palette.edge }]}>
        <View style={styles.heading}>
          <OutcomeMark outcome={outcome} background={palette.accent} foreground={palette.onAccent} reduceMotion={reduceMotion} />
          <Copy variant="section" accessibilityRole="header" style={{ color: palette.accent, flexShrink: 1 }}>{title}</Copy>
        </View>
        {outcome === 'checked' && <Copy>Your reasoning: {attempt.response}</Copy>}
        <Copy style={{ color: palette.accent }}>{attempt.question.explanation}</Copy>
      </View>
      <Button arrow onPress={onNext}>{nextLabel}</Button>
    </View>}
  </>;
}

const styles = StyleSheet.create({
  group: { gap: space.sm },
  panel: { padding: space.md, gap: space.sm, borderWidth: 1, borderRadius: radius.control, borderCurve: 'continuous' },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mark: { width: 40, height: 40, borderRadius: radius.small, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  announcement: { position: 'absolute', width: 1, height: 1, overflow: 'hidden' },
});
