import { router } from 'expo-router';
import { ArrowRight, BookOpen, Check, Flag, LockKeyhole, Search } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { getNextLesson, isAvailable, lessons, worldName, worlds } from '../../src/curriculum';
import { PathNode } from '../../src/learn-path';
import { usePreview } from '../../src/preview-state';
import { radius, size, space, type, useTheme } from '../../src/theme';
import { Button, Copy, Panel, Row, Screen, Section, Target } from '../../src/ui';
import { getUnitPlacement } from '../../src/unit-placement';

const openLesson = (id: string) => router.push({ pathname: '/lesson/[id]', params: { id } });

export default function Learn() {
  const { completed, lessonDrafts } = usePreview();
  const { colors } = useTheme();
  const [query, setQuery] = useState('');
  const [limit, setLimit] = useState(16);
  const [searchFocused, setSearchFocused] = useState(false);
  const next = getNextLesson(completed);
  const unit = next && getUnitPlacement(next.worldId);
  const canPlace = unit?.prerequisites.every((id) => completed.includes(id));
  const search = query.trim().toLowerCase();
  const matches = search ? lessons.filter((lesson) =>
    `${lesson.title} ${lesson.explanation}`.toLowerCase().includes(search)) : [];

  return <Screen>
    <Copy variant="display" accessibilityRole="header">Learn</Copy>
    {next && !search && <Panel elevated>
      <View style={styles.currentLesson}>
        <Copy variant="section" accessibilityRole="header">{worldName(next.worldId)}</Copy>
        <Copy tone="muted">{next.title}</Copy>
      </View>
      <Button arrow onPress={() => openLesson(next.id)}>{lessonDrafts[next.id] ? 'Resume lesson' : 'Start next lesson'}</Button>
      {unit && canPlace && <Target accessibilityLabel={`Test out of ${worldName(unit.unit)}`}
        onPress={() => router.push({ pathname: '/practice', params: { mode: 'placement', unit: unit.unit } })}
        style={styles.testLink}>
        <Flag size={17} color={colors.secondary} />
        <Copy variant="label" style={styles.spread}>Test out of {worldName(unit.unit)}</Copy>
        <ArrowRight size={17} color={colors.secondary} />
      </Target>}
    </Panel>}
    <View style={[styles.search, { borderColor: searchFocused ? colors.focus : colors.outline, backgroundColor: colors.surface }]}>
      <Search size={18} color={colors.muted} />
      <TextInput value={query} onChangeText={(value) => { setQuery(value); setLimit(16); }}
        onFocus={() => setSearchFocused(true)} onBlur={() => setSearchFocused(false)}
        accessibilityLabel="Find a lesson" placeholder="Find a lesson" placeholderTextColor={colors.muted}
        selectionColor={colors.focus} autoCorrect={false} returnKeyType="search"
        style={[type.body, styles.searchInput, { color: colors.ink }]} />
    </View>
    {search ? <Section title={matches.length ? `${matches.length} matching lessons` : 'No matching lessons'}>
      {matches.slice(0, limit).map((lesson) => <Row key={lesson.id} icon={isAvailable(lesson, completed) ? BookOpen : LockKeyhole}
        title={lesson.title} detail={worldName(lesson.worldId)} onPress={() => openLesson(lesson.id)} />)}
      {matches.length > limit && <Button secondary onPress={() => setLimit(limit + 16)}>Show more lessons</Button>}
      {!matches.length && <Copy tone="muted">Try fractions, angles, or counting.</Copy>}
    </Section> : <Section title="Skill tree">
      <View>
        {worlds.map(([id, title], index) => {
          const items = lessons.filter((lesson) => lesson.worldId === id);
          const done = items.filter((lesson) => completed.includes(lesson.id)).length;
          const open = items.some((lesson) => !completed.includes(lesson.id) && isAvailable(lesson, completed));
          const current = next?.worldId === id;
          const detail = done === items.length ? 'Unit cleared' : current ? `${done} of ${items.length} cleared · Up next`
            : open ? `${done} of ${items.length} cleared` : 'Requires earlier skills';
          return <PathNode key={id} title={title} detail={detail} first={index === 0} last={index === worlds.length - 1}
            icon={done === items.length ? Check : open ? BookOpen : LockKeyhole} current={current} complete={done === items.length}
            onPress={() => router.push({ pathname: '/world/[id]', params: { id } })} />;
        })}
      </View>
    </Section>}
  </Screen>;
}

const styles = StyleSheet.create({
  currentLesson: { gap: 2 },
  testLink: { minHeight: size.touch, flexDirection: 'row', alignItems: 'center', gap: space.sm },
  spread: { flex: 1, minWidth: 0 },
  search: { borderWidth: 1, borderRadius: radius.control, paddingHorizontal: space.md, alignItems: 'center', flexDirection: 'row', gap: space.sm },
  searchInput: { minHeight: size.touch, paddingVertical: space.sm, flex: 1, minWidth: 0 },
});
