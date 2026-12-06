import { router } from 'expo-router';
import { ArrowUpRight, Award, Brain, RotateCcw, Sigma } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { dayKey, getActivityWeek, longestStreak } from '../../src/activity';
import { ActivityStrip } from '../../src/activity-strip';
import { lessonById, lessons } from '../../src/curriculum';
import { usePreview } from '../../src/preview-state';
import { skillEvidence } from '../../src/progress-model';
import { space } from '../../src/theme';
import { recommendedLesson, reviewSkills, weakSkills } from '../../src/training-plan';
import { Button, Copy, Meter, Options, PageTitle, Panel, Row, Screen, Section } from '../../src/ui';

const ranges = [{ value: 0, label: 'Today' }, { value: 6, label: '7 days' }, { value: 29, label: '30 days' }, { value: -1, label: 'All time' }];

function formatDuration(ms: number) {
  const seconds = Math.round(ms / 1000);
  return seconds < 60 ? `${seconds} sec` : `${Math.floor(seconds / 60)} min ${seconds % 60} sec`;
}

export default function ProgressScreen() {
  const progress = usePreview();
  const { completed, results, today, activityDays } = progress;
  const [range, setRange] = useState(6);
  const [limit, setLimit] = useState(8);
  const next = recommendedLesson(progress);
  const { week } = getActivityWeek(today, activityDays);
  const activeDays = week.filter((day) => day.active).length;
  const due = reviewSkills(progress, today);
  const weak = weakSkills(progress);
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - range);
  const shown = range === -1 ? results : results.filter((result) => result.date && result.date >= dayKey(start));
  const answered = shown.flatMap((result) => result.mode === 'Memory lab' ? [] : result.attempts ?? [])
    .filter((attempt) => !attempt.assisted && (attempt.outcome === 'correct' || attempt.outcome === 'incorrect'));
  const correct = answered.filter((attempt) => attempt.outcome === 'correct');
  const time = shown.reduce((ms, result) => ms + (result.elapsedMs ?? 0), 0);
  const times = correct.map((attempt) => attempt.elapsedMs).sort((a, b) => a - b);
  const middle = Math.floor(times.length / 2);
  const median = times.length % 2 ? times[middle] : (times[middle - 1] + times[middle]) / 2;
  const evidence = new Set([...completed, ...answered.flatMap((attempt) => attempt.skillId ? [attempt.skillId] : [])]);
  const successfulAnswers = results.reduce((sum, entry) => sum + (entry.mode === 'Memory lab' ? 0 : entry.correct), 0);
  const milestones = [
    completed.length >= 1 && { title: 'First lesson', detail: 'Cleared a lesson on the learning path' },
    completed.length >= 10 && { title: 'Ten lessons', detail: 'Cleared ten lessons on the learning path' },
    longestStreak(activityDays) >= 7 && { title: 'One week of training', detail: 'Trained seven days in a row' },
    successfulAnswers >= 100 && { title: '100 correct answers', detail: 'Solved 100 practice and challenge questions' },
  ];

  return <Screen>
    <PageTitle title="Progress" description="See what you’ve learned and how often you train." />
    <Panel elevated>
      <View style={{ gap: space.sm }}>
        <Copy variant="section" accessibilityRole="header">Learning path</Copy>
        <Copy variant="title">{completed.length} of {lessons.length} lessons cleared</Copy>
        <Meter value={completed.length} total={lessons.length} label="Curriculum lessons cleared" />
      </View>
      {next && <Button secondary arrow onPress={() => router.push({ pathname: '/lesson/[id]', params: { id: next.id } })}>
        {progress.lessonDrafts[next.id] ? 'Resume lesson' : 'Start next lesson'}
      </Button>}
    </Panel>
    <Section title="Last 7 days">
      <Copy tone="muted">{activeDays ? `${activeDays} ${activeDays === 1 ? 'day' : 'days'} trained` : 'Finish a lesson or practice set to mark your first day.'}</Copy>
      <ActivityStrip week={week} />
    </Section>
    <Section title="Training history">
      <Options choices={ranges} selected={range} onSelect={(value) => { setRange(value); setLimit(8); }} />
      {shown.length > 0 && <Panel style={{ gap: space.sm }}>
        <Copy variant="title">{shown.length} {shown.length === 1 ? 'session' : 'sessions'}{time ? ` · ${formatDuration(time)} active` : ''}</Copy>
        {answered.length > 0 && <Copy tone="muted">{Math.round(correct.length * 100 / answered.length)}% accuracy across {answered.length} unassisted answers</Copy>}
        {times.length > 0 && <Copy tone="muted">{(median / 1000).toFixed(1)} s median for correct answers</Copy>}
      </Panel>}
      {shown.slice(0, limit).map((result, index) => <Row key={result.id ?? index}
        title={result.mode} detail={`${result.correct} of ${result.total} correct${result.date ? ` · ${result.date}` : ' · Earlier session'}`}
        icon={result.mode === 'Memory lab' ? Brain : Sigma}
        onPress={result.id ? () => router.push({ pathname: '/result/[id]', params: { id: result.id! } }) : undefined} />)}
      {shown.length === 0 && <Copy tone="muted">{results.length ? 'There are no sessions in this date range.' : 'Your practice and challenge scores will appear here.'}</Copy>}
      {shown.length > limit && <Button secondary onPress={() => setLimit(limit + 8)}>Show more sessions</Button>}
    </Section>
    {due.length > 0 && <Row title="Spaced review" detail={`${due.length} skills due`} icon={RotateCcw}
      onPress={() => router.push({ pathname: '/practice', params: { mode: 'review', skills: due.slice(0, 3).join(',') } })} />}
    {weak.length > 0 && <Section title="Focus areas">
      {weak.slice(0, 3).map(({ id, accuracy, count }) => <Row key={id} title={lessonById.get(id)!.title} icon={ArrowUpRight}
        detail={`${Math.round((accuracy ?? 0) * 100)}% over ${Math.min(count, 10)} recent answers`}
        onPress={() => router.push({ pathname: '/lesson/[id]', params: { id } })} />)}
    </Section>}
    {evidence.size > 0 && <Section title="Skill progress">
      {[...evidence].slice(0, 8).flatMap((id) => {
        const lesson = lessonById.get(id);
        if (!lesson) return [];
        const skill = skillEvidence(progress, id);
        return <Row key={id} title={lesson.title} detail={`${skill.stage}${skill.count ? ` · ${skill.count} independent answers` : ''}`}
          icon={ArrowUpRight} onPress={() => router.push({ pathname: '/lesson/[id]', params: { id } })} />;
      })}
      {evidence.size > 8 && <Button secondary onPress={() => router.navigate('/learn')}>Browse all skills</Button>}
    </Section>}
    {milestones.some(Boolean) && <Section title="Milestones">
      {milestones.map((milestone) => milestone && <Row key={milestone.title} {...milestone} icon={Award} />)}
    </Section>}
  </Screen>;
}
