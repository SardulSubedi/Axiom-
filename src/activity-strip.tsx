import { Check } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';
import { dayKey, type getActivityWeek } from './activity';
import { space, useTheme } from './theme';
import { Copy } from './ui';

const dayName = new Intl.DateTimeFormat(undefined, { weekday: 'short' });
const fullDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

export function ActivityStrip({ week }: { week: ReturnType<typeof getActivityWeek>['week'] }) {
  const { colors } = useTheme();

  return (
    <View style={styles.week}>
      {week.map(({ date, active, isToday }) => (
        <View
          key={dayKey(date)}
          accessible
          accessibilityLabel={`${fullDate.format(date)}${isToday ? ', today' : ''}, ${active ? 'trained' : 'no training recorded'}`}
          style={styles.day}
        >
          <View style={[styles.dayMark, {
            borderColor: isToday ? colors.ink : colors.outline,
            backgroundColor: active ? colors.ink : colors.active,
          }]}>
            {active && <Check size={16} strokeWidth={1.8} color={colors.canvas} />}
          </View>
          <Copy variant="small" tone={isToday ? 'ink' : 'muted'} style={styles.dayLabel}>{dayName.format(date)}</Copy>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  week: { flexDirection: 'row' },
  day: { flex: 1, minWidth: 0, alignItems: 'center', gap: space.sm },
  dayMark: { width: 24, height: 24, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  dayLabel: { textAlign: 'center' },
});
