import { router } from 'expo-router';
import { Clock3, Flame, Trophy } from 'lucide-react-native';
import { View } from 'react-native';
import { dayKey } from '../../src/activity';
import { practiceLength } from '../../src/arithmetic';
import { usePreview } from '../../src/preview-state';
import { space } from '../../src/theme';
import { Button, Copy, PageTitle, Panel, Row, Screen, Section } from '../../src/ui';

export default function Arena() {
  const { results, today } = usePreview();
  const dailyKey = `daily-60-v1:${dayKey(today)}`;
  const daily = results.filter((result) => result.benchmark === dailyKey && !result.interrupted);
  const warmups = results.filter((result) => result.mode === 'Arena warm-up' && !result.interrupted && result.total === practiceLength);
  const best = (scores: typeof results) => scores.reduce((score, result) => Math.max(score, result.correct), 0);
  const personal = results.filter((result) => result.benchmark?.startsWith('daily-60-v1:') && !result.interrupted);

  return <Screen>
    <PageTitle title="Arena" description="Play a daily challenge and track your own records." />
    <Panel elevated>
      <View style={{ gap: space.sm }}>
        <Copy variant="label" tone="muted">60 seconds · 20 questions at most</Copy>
        <Copy variant="headline" accessibilityRole="header">Daily challenge</Copy>
        <Copy>Four operations at medium difficulty. Earn one point per correct answer. Today’s set is the same on every run.</Copy>
        {daily.length > 0 && <Copy variant="title">Today’s best · {best(daily)} correct</Copy>}
      </View>
      <Button icon={Flame} arrow onPress={() => router.push({ pathname: '/practice', params: { mode: 'daily' } })}>Open daily challenge</Button>
    </Panel>
    <Section title="Practice rounds">
      <Row icon={Clock3} title="Mixed warm-up" detail={`Five easy questions, untimed${warmups.length ? ` · Best ${best(warmups)}/5` : ''}`}
        onPress={() => router.push({ pathname: '/practice', params: { mode: 'warmup' } })} />
    </Section>
    <Section title="Personal records">
      {personal.length ? <Row icon={Trophy} title={`${best(personal)} correct`} detail="Best daily challenge score · 60-second format"
        onPress={() => router.navigate('/progress')} /> : <Copy tone="muted">Complete a daily challenge to set your first timed record.</Copy>}
    </Section>
  </Screen>;
}
