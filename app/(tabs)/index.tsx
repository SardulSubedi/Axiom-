import Constants from 'expo-constants';
import { router } from 'expo-router';
import { ArrowUpRight, BookOpen, Brain, ChevronRight, Clock3, Flame, Settings, Sigma } from 'lucide-react-native';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { getActivityWeek } from '../../src/activity';
import { ActivityStrip } from '../../src/activity-strip';
import { getNextLesson, lessons } from '../../src/curriculum';
import { Wordmark } from '../../src/diagrams';
import { usePreview } from '../../src/preview-state';
import { icon, radius, size, space, useTheme } from '../../src/theme';
import { recommendedLesson, reviewSkills } from '../../src/training-plan';
import { Button, Copy, IconButton, Meter, Panel, Row, Screen, Section, Target, TopBar } from '../../src/ui';

const dateFormat = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
const isTesting = Constants.expoConfig?.extra?.variant === 'testing';
const practice = [
  { title: 'Mental math', detail: 'Arithmetic drills', Icon: Sigma, open: () => router.navigate('/train') },
  { title: 'Memory lab', detail: 'Recall exercises', Icon: Brain, open: () => router.push('/memory') },
];
const lessonMark = [
  { style: { top: 5, left: 29 }, tone: 'solid' },
  { style: { top: 5, left: 57 }, tone: 'soft' },
  { style: { top: 33, left: 1 }, tone: 'soft' },
  { style: { top: 33, left: 29 }, tone: 'solid' },
  { style: { top: 33, left: 57 }, tone: 'outline' },
] as const;

export default function Home() {
  const { colors, isDark } = useTheme();
  const progress = usePreview();
  const { completed, results, goal, today, activityDays, lessonDrafts } = progress;
  const { width, fontScale } = useWindowDimensions();
  const stackPractice = width < 340 || fontScale > 1.25;
  const next = recommendedLesson(progress);
  const following = next && getNextLesson([...completed, next.id]);
  const reviewCount = reviewSkills(progress, today).length;
  const latest = results[0];
  const { week, streak, trainedToday } = getActivityWeek(today, activityDays);
  const lessonAction = next ? (lessonDrafts[next.id] ? 'Resume lesson' : 'Start lesson') : 'Start practice';
  const markColor = isDark ? colors.primary : '#527232';

  function openLesson() {
    if (next) router.push({ pathname: '/lesson/[id]', params: { id: next.id } });
    else router.push('/practice');
  }

  return (
    <Screen hideWebScrollIndicator header={
      <TopBar>
        <Wordmark />
        <View style={styles.headerActions}>
          {isTesting
            ? <Copy variant="label" tone="secondary">Testing</Copy>
            : <Copy variant="label" tone="muted" style={styles.date}>{dateFormat.format(today)}</Copy>}
          <IconButton label="Settings" icon={Settings} onPress={() => router.push('/settings')} />
        </View>
      </TopBar>
    }>
      <Panel style={{
        backgroundColor: isDark ? '#20281B' : '#F0F5E7',
        borderColor: isDark ? '#3B4A30' : '#DAE6CA',
        gap: space.md,
      }}>
        <View style={styles.lessonHeader}>
          <View style={[styles.lessonIcon, { backgroundColor: isDark ? '#35432A' : '#DFEACC' }]}>
            <BookOpen size={21} strokeWidth={icon.strokeWidth} color={markColor} />
          </View>
          {fontScale <= 1.25 && (
            <View aria-hidden pointerEvents="none" style={styles.lessonMark}>
              {lessonMark.map(({ style, tone }) => (
                <View key={`${style.top}-${style.left}`} style={[
                  styles.mark, style,
                  { borderColor: markColor, backgroundColor: tone === 'outline' ? 'transparent' : markColor },
                  tone === 'soft' && { opacity: 0.28 },
                ]} />
              ))}
            </View>
          )}
        </View>
        <View style={styles.lessonText}>
          <Copy variant="headline" accessibilityRole="header">{next?.title ?? 'Mixed practice'}</Copy>
          <Copy style={{ color: isDark ? '#C4D2BC' : '#405039' }}>
            {next?.explanation ?? 'Keep your arithmetic sharp with five untimed questions.'}
          </Copy>
        </View>
        <Button arrow onPress={openLesson}>{lessonAction}</Button>
        {next?.worldId === 'F' && (
          <Target
            onPress={() => router.push({ pathname: '/practice', params: { mode: 'placement', unit: 'F' } })}
            style={styles.placementLink}
          >
            <Copy variant="label" tone="secondary" style={styles.shrink}>Test out of Foundations</Copy>
            <ChevronRight size={16} color={colors.secondary} strokeWidth={icon.strokeWidth} />
          </Target>
        )}
      </Panel>

      <Section title="Quick practice">
        <View style={[styles.practice, stackPractice && styles.stackedPractice]}>
          {practice.map(({ title, detail, Icon, open }, index) => {
            const tint = index === 0
              ? (isDark ? { surface: '#1D2938', icon: '#B8D8FF' } : { surface: '#E9F2FC', icon: '#235A94' })
              : (isDark ? { surface: '#2B2235', icon: '#E1CBF8' } : { surface: '#F3EAF9', icon: '#673E88' });
            return (
              <Target
                key={title}
                accessibilityLabel={title}
                accessibilityHint={detail}
                onPress={open}
                style={[styles.practiceTile, stackPractice && styles.stackedTile, { backgroundColor: tint.surface }]}
              >
                <View style={styles.tileIcons}>
                  <Icon {...icon} color={tint.icon} />
                  <ArrowUpRight size={18} strokeWidth={icon.strokeWidth} color={tint.icon} />
                </View>
                <View style={styles.tileText}>
                  <Copy variant="title">{title}</Copy>
                  <Copy variant="label" style={{ color: tint.icon }}>{detail}</Copy>
                </View>
              </Target>
            );
          })}
        </View>
      </Section>

      <Section title="Your plan">
        <Row
          title="Daily workout"
          detail={reviewCount ? `${goal} min goal · ${reviewCount} due for review` : `${goal} min goal · Warm-up, lesson, practice and memory`}
          icon={Clock3}
          onPress={() => router.push('/workout')}
        />
        {following && (
          <View style={styles.following}>
            <Copy variant="label" tone="muted">After this</Copy>
            <Copy variant="title" style={styles.followingTitle}>{following.title}</Copy>
          </View>
        )}
      </Section>

      <Section title="Your activity" trailing={
        <Target accessibilityLabel="View progress dashboard" onPress={() => router.navigate('/progress')} style={styles.progressLink}>
          <Copy variant="label" tone="secondary" style={styles.shrink}>View progress</Copy>
          <ChevronRight size={16} color={colors.secondary} strokeWidth={icon.strokeWidth} />
        </Target>
      }>
        <Panel>
          <View style={styles.streak}>
            <Flame size={22} strokeWidth={icon.strokeWidth} color={markColor} />
            <View style={styles.shrink}>
              <Copy variant="title">{streak > 0 ? `${streak}-day streak` : 'Last 7 days'}</Copy>
              <Copy variant="label" tone="muted">
                {trainedToday ? 'You trained today.' : streak > 0 ? 'Train today to keep your streak going.' : 'Your training days will appear here.'}
              </Copy>
            </View>
          </View>
          <ActivityStrip week={week} />
          <View style={[styles.progress, { borderTopColor: colors.outline }]}>
            <Copy variant="title">{completed.length} of {lessons.length} lessons cleared</Copy>
            <Meter value={completed.length} total={lessons.length} label="Curriculum lessons cleared" />
            {latest && <Copy variant="label" tone="muted">Latest session · {latest.mode}, {latest.correct} of {latest.total} correct</Copy>}
          </View>
        </Panel>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: space.sm, flexShrink: 1 },
  date: { textAlign: 'right', flexShrink: 1 },
  shrink: { flexShrink: 1 },
  lessonHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  lessonIcon: { width: 44, height: 44, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center' },
  lessonMark: { position: 'absolute', top: 0, end: 0, width: 82, height: 56 },
  mark: { position: 'absolute', width: 22, height: 22, borderRadius: 11, borderWidth: 1.5 },
  lessonText: { gap: 4 },
  placementLink: { minHeight: size.touch, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: -space.sm },
  practice: { flexDirection: 'row', gap: space.sm },
  stackedPractice: { flexDirection: 'column' },
  practiceTile: { flex: 1, minWidth: 0, minHeight: 116, borderRadius: radius.panel, borderCurve: 'continuous', padding: space.md, gap: space.md },
  stackedTile: { flex: 0, minHeight: size.touch, gap: space.sm },
  tileIcons: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  tileText: { gap: 2 },
  following: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap', columnGap: space.sm, paddingHorizontal: space.sm, paddingVertical: 4 },
  followingTitle: { flexShrink: 1 },
  progressLink: { minHeight: size.touch, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 4 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  progress: { paddingTop: space.md, borderTopWidth: 1, gap: space.sm },
});
