import { router } from 'expo-router';
import { BookOpen, Brain, Check, Clock3, RotateCcw, Sigma, Zap } from 'lucide-react-native';
import { View } from 'react-native';
import { dayKey } from '../src/activity';
import { lessonById } from '../src/curriculum';
import { usePreview } from '../src/preview-state';
import { space, useTheme } from '../src/theme';
import { allocateMinutes, recommendedLesson, reviewSkills, weakSkills } from '../src/training-plan';
import { Button, Copy, DetailHeader, Meter, PageTitle, Panel, Row, Screen, Section } from '../src/ui';

export default function Workout() {
  const progress = usePreview();
  const { goal, today } = progress;
  const { colors } = useTheme();
  const next = recommendedLesson(progress);
  const review = reviewSkills(progress, today).slice(0, 3);
  const weak = weakSkills(progress).filter(({ id }) => progress.completed.includes(id)).slice(0, 2);
  const [warm, learn, practise, retain, memory] = allocateMinutes(goal);
  const practice = () => router.push({ pathname: '/practice', params: { count: goal >= 30 ? '15' : '5' } });
  const date = dayKey(today);
  const learnedToday = progress.lessonHistory.find((entry) => entry.date === date);
  const scheduledLesson = learnedToday ? lessonById.get(learnedToday.lessonId) ?? next : next;
  const todayResults = progress.results.filter((result) => result.date === date && !result.interrupted
    && result.attempts?.some((attempt) => attempt.outcome !== 'skipped'));
  const has = (mode: typeof todayResults[number]['mode']) => todayResults.some((result) => result.mode === mode);
  const todayPractice = todayResults.filter((result) => result.mode === 'Mental math').length;
  const activities = [
    { icon: Zap, title: 'Warm up', detail: `About ${warm} min · Five familiar arithmetic questions`, done: has('Arena warm-up'),
      open: () => router.push({ pathname: '/practice', params: { mode: 'warmup' } }) },
    ...(scheduledLesson ? [{ icon: BookOpen, title: scheduledLesson.title, detail: `About ${learn} min · Learn and try a new skill`,
      done: !!learnedToday,
      open: () => router.push({ pathname: '/lesson/[id]', params: { id: scheduledLesson.id } }) }] : []),
    { icon: Sigma, title: 'Independent practice', detail: `About ${practise} min · Build accuracy with a mixed set`, done: todayPractice > 0, open: practice },
    { icon: RotateCcw, title: review.length ? 'Spaced review' : weak.length ? 'Work on weaker skills' : 'Consolidate',
      detail: `About ${retain} min · ${review.length ? 'Review due skills' : weak.length ? 'Practise skills with recent misses' : 'Repeat a familiar skill'}`,
      done: has('Spaced review') || has('Weakness training') || todayPractice >= 2,
      open: () => review.length || weak.length ? router.push({ pathname: '/practice',
        params: { mode: review.length ? 'review' : 'weakness', skills: (review.length ? review : weak.map(({ id }) => id)).join(',') } }) : practice() },
    { icon: Brain, title: 'Memory lab', detail: `About ${memory} min · Finish with recall practice`, done: has('Memory lab'),
      open: () => router.push({ pathname: '/memory', params: { id: 'M01' } }) },
  ];
  const done = activities.filter((activity) => activity.done).length;
  const remaining = activities.find((activity) => !activity.done);

  return <Screen detail header={<DetailHeader title="Your plan" />}>
    <PageTitle title="Daily workout" description="Train at your own pace. Each activity is ready whenever you are." />
    <Panel elevated>
      <View style={{ flexDirection: 'row', gap: space.sm, alignItems: 'center' }}>
        <Clock3 size={20} color={colors.secondary} />
        <Copy variant="section">{goal}-minute training goal</Copy>
      </View>
      <Meter value={done} total={activities.length} label="Today’s workout progress" />
      <Copy tone="muted">{remaining ? `${done} of ${activities.length} activities complete` : 'You finished today’s workout.'}</Copy>
      {remaining && <Button arrow onPress={remaining.open}>{done ? 'Continue workout' : 'Start workout'}</Button>}
    </Panel>
    <Section title="Today’s activities">
      {activities.map(({ title, detail, icon, open, done }) => <Row key={title} icon={icon} title={title}
        detail={done ? 'Completed today' : detail} onPress={open} trailing={done ? <Check size={18} color={colors.secondary} /> : undefined} />)}
    </Section>
  </Screen>;
}
