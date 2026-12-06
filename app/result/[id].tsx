import { router, useLocalSearchParams } from 'expo-router';
import { Check, Minus, X } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { getNextLesson, worldName } from '../../src/curriculum';
import { usePreview } from '../../src/preview-state';
import { space, useTheme } from '../../src/theme';
import { Button, Copy, DetailHeader, Panel, Row, Screen, Section } from '../../src/ui';
import { getPlacementUnit } from '../../src/unit-placement';

export default function ResultScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { results, completed } = usePreview();
  const { colors } = useTheme();
  const result = results.find((entry) => entry.id === id);
  const [expanded, setExpanded] = useState<number | null>(null);
  const [limit, setLimit] = useState(15);
  const header = <DetailHeader title={result?.mode ?? 'Session results'} />;
  if (!result) return <Screen detail header={header}><Copy>That session is unavailable.</Copy>
    <Button arrow onPress={() => router.dismissTo('/progress')}>View progress</Button></Screen>;
  const attempts = result.attempts ?? [];
  const skips = attempts.filter((attempt) => attempt.outcome === 'skipped').length;
  const answered = result.total - skips;
  const time = result.elapsedMs ?? 0;
  const unit = result.mode === 'Placement' ? getPlacementUnit(result.benchmark) : undefined;
  const credited = result.placedLessons?.length ?? 0;
  const unitCleared = unit?.credit.every((id) => completed.includes(id));
  const next = getNextLesson(completed);
  const canRetry = unit && !unitCleared && unit.prerequisites.every((id) => completed.includes(id));
  const compare = result.mode !== 'Placement' && result.benchmark && !result.interrupted && result.correct > 0
    && result.correct > Math.max(0, ...results.filter((entry) => entry.id !== result.id && entry.benchmark === result.benchmark && !entry.interrupted).map((entry) => entry.correct));

  return <Screen detail header={header}>
    <Panel elevated>
      <Copy variant="label" tone="muted">{result.interrupted ? 'Session ended early' : compare ? 'New personal best' : 'Session results'}</Copy>
      <Copy variant="display" accessibilityRole="header">{result.correct}/{result.total}</Copy>
      <Copy variant="title">{result.correct} correct · {answered - result.correct} incorrect · {skips} skipped</Copy>
      <Copy tone="muted">{answered ? `${Math.round(result.correct / answered * 100)}% accuracy on answered questions` : 'No questions answered'}
        {time > 0 ? ` · ${Math.max(1, Math.round(time / 1000))} seconds active` : ''}</Copy>
      {time > 0 && result.mode !== 'Memory lab' && <Copy tone="muted">{Math.round(result.correct * 60_000 / time)} correct per minute</Copy>}
      {result.memory && <Copy tone="muted">{result.memory.matching} of {result.memory.positions} positions recalled correctly</Copy>}
    </Panel>
    {unit ? <Panel>
      <Copy variant="section">{credited > 0 ? `${worldName(unit.unit)} cleared`
        : unitCleared ? `${worldName(unit.unit)} already cleared` : 'Keep working on this unit'}</Copy>
      {credited > 0 ? <>
        <Copy tone="muted">You cleared {credited} {credited === 1 ? 'lesson' : 'lessons'} by placement.{next ? ` Up next: ${next.title}.` : ''}</Copy>
        <Button arrow onPress={() => router.dismissTo('/learn')}>Continue learning</Button>
      </> : <>
        {!unitCleared && <Copy tone="muted">A placement test requires every answer to be correct. Review your answers below or work through the unit before trying again.</Copy>}
        <Button arrow onPress={() => router.dismissTo({ pathname: '/world/[id]', params: { id: unit.unit } })}>{`Open ${worldName(unit.unit)}`}</Button>
        {canRetry && <Button secondary onPress={() => router.replace({ pathname: '/practice', params: { mode: 'placement', unit: unit.unit } })}>Retry placement test</Button>}
      </>}
    </Panel> : <Button arrow onPress={() => router.dismissTo('/progress')}>View progress</Button>}
    {attempts.length > 0 && <Section title="Review your answers">
      {attempts.slice(0, limit).map((attempt, index) => <View key={index} style={{ gap: space.sm }}>
        <Row title={attempt.question.prompt} detail={attempt.outcome === 'skipped' ? 'Skipped' : `Your answer · ${attempt.response}`}
          icon={attempt.outcome === 'correct' ? Check : attempt.outcome === 'incorrect' ? X : Minus}
          onPress={() => setExpanded(expanded === index ? null : index)} />
        {expanded === index && <View style={{ gap: space.sm, padding: space.md, backgroundColor: colors.surface }}>
          <Copy variant="title">Answer · {attempt.question.answer}</Copy>
          <Copy tone="muted">{attempt.question.explanation}</Copy>
        </View>}
      </View>)}
      {attempts.length > limit && <Button secondary onPress={() => setLimit(limit + 15)}>Show more answers</Button>}
    </Section>}
  </Screen>;
}
