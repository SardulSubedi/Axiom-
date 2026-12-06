import { router, useLocalSearchParams } from 'expo-router';
import { BookOpen, Check, Flag, LockKeyhole, Play } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';
import { isAvailable, lessonById, lessons, worldName } from '../../src/curriculum';
import { PathNode } from '../../src/learn-path';
import { usePreview } from '../../src/preview-state';
import { placedLessonIds } from '../../src/progress-model';
import { Button, Copy, DetailHeader, Meter, Panel, Screen, Section } from '../../src/ui';
import { getUnitPlacement } from '../../src/unit-placement';

const pageSize = 16;

export default function World() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <UnitPath key={id} id={id ?? ''} />;
}

function UnitPath({ id }: { id: string }) {
  const { completed, lessonDrafts, lessonHistory, results } = usePreview();
  const [more, setMore] = useState(0);
  const placed = placedLessonIds(results);
  const completedInLesson = new Set(lessonHistory.map((entry) => entry.lessonId));
  const items = lessons.filter((lesson) => lesson.worldId === id);
  const done = items.filter((lesson) => completed.includes(lesson.id)).length;
  const nextIndex = items.findIndex((lesson) => !completed.includes(lesson.id) && isAvailable(lesson, completed));
  const next = items[nextIndex];
  const title = worldName(id);
  const unit = getUnitPlacement(id);
  const missing = unit?.prerequisites.filter((id) => !completed.includes(id)) ?? [];
  const limit = Math.max(1, Math.ceil((nextIndex + 1) / pageSize)) * pageSize + more;
  const openLesson = (id: string) => router.push({ pathname: '/lesson/[id]', params: { id } });
  const visible = items.slice(0, limit);

  if (!items.length) return <Screen detail header={<DetailHeader title="Learn" />}>
    <Copy variant="headline" accessibilityRole="header">Unit unavailable</Copy>
    <Button arrow onPress={() => router.dismissTo('/learn')}>Back to skill tree</Button>
  </Screen>;

  return <Screen detail header={<DetailHeader title="Learn" />}>
    <Panel elevated>
      <Copy variant="headline" accessibilityRole="header">{title}</Copy>
      <Copy tone="muted">{done} of {items.length} lessons cleared</Copy>
      <Meter value={done} total={items.length} label={`${title} progress`} />
      {next && <Button arrow onPress={() => openLesson(next.id)}>{lessonDrafts[next.id] ? 'Resume lesson' : 'Start next lesson'}</Button>}
      {unit && done < items.length && (missing.length === 0
        ? <Button secondary icon={Flag} onPress={() => router.push({ pathname: '/practice', params: { mode: 'placement', unit: id } })}>Test out of this unit</Button>
        : <Copy variant="label" tone="muted">Test out unlocks after you clear {missing.length} prerequisite {missing.length === 1 ? 'lesson' : 'lessons'}.</Copy>)}
    </Panel>
    <Section title="Lessons">
      <View>
        {visible.map((lesson, index) => {
          const open = isAvailable(lesson, completed);
          const done = completed.includes(lesson.id);
          const tested = done && placed.has(lesson.id) && !completedInLesson.has(lesson.id);
          const current = lesson.id === next?.id;
          const requirement = lesson.prerequisites.find((id) => !completed.includes(id));
          const detail = tested ? 'Cleared by placement' : done ? 'Complete' : !open && requirement ? `Requires ${lessonById.get(requirement)?.title}`
            : lessonDrafts[lesson.id] ? 'In progress' : current ? 'Up next' : 'Available';
          return <PathNode key={lesson.id} title={lesson.title} detail={detail} first={index === 0} last={index === visible.length - 1}
            icon={tested ? Flag : done ? Check : !open ? LockKeyhole : current ? Play : BookOpen}
            current={current} complete={done} onPress={() => openLesson(lesson.id)} />;
        })}
      </View>
      {items.length > limit && <Button secondary onPress={() => setMore((value) => value + pageSize)}>Show more lessons</Button>}
    </Section>
  </Screen>;
}
