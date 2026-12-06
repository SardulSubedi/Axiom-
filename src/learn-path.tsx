import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { radius, space, useTheme } from './theme';
import { Copy, Target } from './ui';

export function PathNode({ title, detail, icon: Icon, current, complete, first, last, onPress }: {
  title: string;
  detail: string;
  icon: LucideIcon;
  current?: boolean;
  complete?: boolean;
  first: boolean;
  last: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return <Target onPress={onPress} accessibilityLabel={`${title}. ${detail}`} style={styles.node}>
    {!(first && last) && <View pointerEvents="none" style={[
      styles.track, { backgroundColor: colors.outline }, first && styles.trackStart, last && styles.trackEnd,
    ]} />}
    <View style={[styles.marker, {
      backgroundColor: current ? colors.primary : complete ? colors.raised : colors.surface,
      borderColor: current ? colors.primary : colors.outline,
    }]}>
      <Icon size={19} strokeWidth={2} color={current ? colors.onPrimary : complete ? colors.ink : colors.muted} />
    </View>
    <View style={styles.label}>
      <Copy variant="title">{title}</Copy>
      <Copy variant="label" tone="muted">{detail}</Copy>
    </View>
    <ChevronRight size={17} color={colors.muted} />
  </Target>;
}

const styles = StyleSheet.create({
  node: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, minHeight: 66, gap: 14 },
  track: { position: 'absolute', top: 0, bottom: 0, left: 21, width: 2 },
  trackStart: { top: '50%' },
  trackEnd: { bottom: '50%' },
  marker: { width: 44, height: 44, borderRadius: radius.control, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  label: { flex: 1, minWidth: 0, gap: space.sm / 4 },
});
