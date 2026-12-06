import { router } from 'expo-router';
import { Brain, ChevronDown, ChevronUp, Clock3, Route, RotateCcw, Target as TargetIcon } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { defaultPractice, levels, operations, practiceLength, type Level, type Operation } from '../../src/arithmetic';
import { usePreview } from '../../src/preview-state';
import { useReducedMotion } from '../../src/reduced-motion';
import { icon, size, space, useTheme } from '../../src/theme';
import { reviewSkills, weakSkills } from '../../src/training-plan';
import { Button, Copy, Options, PageTitle, Panel, Row, Screen, Section, Target } from '../../src/ui';

const choices = <T extends string | number>(values: readonly T[]) => values.map((value) => ({ value, label: String(value) }));

export default function Train() {
  const progress = usePreview();
  const [operation, setOperation] = useState<Operation>(defaultPractice.operation);
  const [level, setLevel] = useState<Level>(defaultPractice.level);
  const [count, setCount] = useState(practiceLength);
  const [duration, setDuration] = useState(0);
  const [feedback, setFeedback] = useState('Immediate');
  const [hints, setHints] = useState('Off');
  const [skips, setSkips] = useState('Allowed');
  const [expanded, setExpanded] = useState(false);
  const opacity = useRef(new Animated.Value(0)).current;
  const reduceMotion = useReducedMotion();
  const { colors } = useTheme();
  const Chevron = expanded ? ChevronUp : ChevronDown;
  const due = reviewSkills(progress, progress.today);
  const weak = weakSkills(progress).filter(({ id }) => progress.completed.includes(id));
  const start = () => router.push({
    pathname: '/practice',
    params: { operation, level, count: String(count), duration: String(duration), hints: hints.toLowerCase(), feedback: feedback === 'Immediate' ? 'now' : 'end', skips: skips === 'Allowed' ? 'on' : 'off' },
  });

  useEffect(() => {
    if (!expanded) { opacity.setValue(0); return; }
    if (reduceMotion) return;
    const reveal = Animated.timing(opacity, { toValue: 1, duration: 160, easing: Easing.out(Easing.cubic), useNativeDriver: Platform.OS !== 'web' });
    reveal.start();
    return () => reveal.stop();
  }, [expanded, opacity, reduceMotion]);

  return <Screen>
    <PageTitle title="Train" description="Build accuracy, then work on speed and retention." />
    <Panel elevated>
      <View style={styles.group}>
        <Copy variant="section" accessibilityRole="header">Mental math</Copy>
        <Copy tone="muted">{duration ? `${duration} seconds` : `${count} questions`} · {operation} · {level}</Copy>
      </View>
      <Button arrow onPress={start}>Start practice</Button>
      <View style={[styles.customize, { borderTopColor: colors.outline }]}>
        <Target accessibilityLabel="Customize practice" aria-expanded={expanded} onPress={() => setExpanded((previous) => !previous)} style={styles.disclosure}>
          <Copy variant="label" tone="secondary" style={{ flex: 1 }}>Customize practice</Copy>
          <Chevron size={20} strokeWidth={icon.strokeWidth} color={colors.secondary} />
        </Target>
        {expanded && <Animated.View style={[styles.customOptions, !reduceMotion && { opacity }]}>
          <View style={styles.group}><Copy variant="label">Operation</Copy><Options columns={2} choices={choices(operations)} selected={operation} onSelect={setOperation} /></View>
          <View style={styles.group}><Copy variant="label">Difficulty</Copy><Options columns={3} choices={choices(levels)} selected={level} onSelect={setLevel} /></View>
          <View style={styles.group}><Copy variant="label">Time limit</Copy><Options choices={[0, 30, 60, 120].map((value) => ({ value, label: value ? `${value} s` : 'Untimed' }))} selected={duration} onSelect={setDuration} /></View>
          {!duration && <View style={styles.group}><Copy variant="label">Questions</Copy><Options choices={choices([5, 10, 15, 20])} selected={count} onSelect={setCount} /></View>}
          <View style={styles.group}><Copy variant="label">Feedback</Copy><Options choices={choices(['Immediate', 'After session'])} selected={feedback} onSelect={setFeedback} /></View>
          <View style={styles.group}><Copy variant="label">Hints</Copy><Options choices={choices(['Off', 'On'])} selected={hints} onSelect={setHints} /></View>
          <View style={styles.group}><Copy variant="label">Skipping</Copy><Options choices={choices(['Allowed', 'Disabled'])} selected={skips} onSelect={setSkips} /></View>
          <Button arrow onPress={start}>Start customized set</Button>
        </Animated.View>}
      </View>
    </Panel>
    <Section title="Build and retain">
      {due.length > 0 && <Row icon={RotateCcw} title="Spaced review" detail={`${due.length} ${due.length === 1 ? 'skill' : 'skills'} due`}
        onPress={() => router.push({ pathname: '/practice', params: { mode: 'review', skills: due.slice(0, 3).join(',') } })} />}
      {weak.length > 0 && <Row icon={TargetIcon} title="Weakness training" detail={`Revisit ${weak.length} ${weak.length === 1 ? 'skill' : 'skills'} with recent misses`}
        onPress={() => router.push({ pathname: '/practice', params: { mode: 'weakness', skills: weak.slice(0, 2).map(({ id }) => id).join(','), hints: 'on' } })} />}
      <Row icon={Clock3} title="Speed training" detail="An optional 60-second arithmetic set" onPress={() => router.push({ pathname: '/practice', params: { mode: 'speed', operation, level } })} />
      <Row icon={Brain} title="Memory lab" detail="Eight exercises for recall and mental tracking" onPress={() => router.push('/memory')} />
      <Row icon={Route} title="Placement check" detail="Demonstrate foundations you already know" onPress={() => router.push({ pathname: '/practice', params: { mode: 'placement' } })} />
    </Section>
  </Screen>;
}

const styles = StyleSheet.create({
  group: { gap: space.sm },
  customize: { borderTopWidth: 1 },
  disclosure: { minHeight: size.touch, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  customOptions: { gap: space.md, paddingTop: space.sm },
});
