import { View } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg';
import type { MathDiagram } from './answers';
import { radius, space, useTheme } from './theme';
import { Copy } from './ui';

export function Wordmark() {
  const { colors, isDark } = useTheme();
  return (
    <View accessible accessibilityLabel="Axiom" style={{ flexDirection: 'row', alignItems: 'center', gap: space.sm, flexShrink: 1 }}>
      <Svg width={34} height={34} viewBox="0 0 40 40" aria-hidden>
        <Defs>
          <LinearGradient id="axiom-bevel" x1="12%" y1="8%" x2="85%" y2="96%">
            <Stop offset="0" stopColor={isDark ? '#B9B9B9' : '#696969'} />
            <Stop offset="0.33" stopColor={isDark ? '#F6F6F6' : '#2C2C2C'} />
            <Stop offset="0.58" stopColor={isDark ? '#626262' : '#7D7D7D'} />
            <Stop offset="0.82" stopColor={isDark ? '#C8C8C8' : '#414141'} />
            <Stop offset="1" stopColor={isDark ? '#EEEEEE' : '#242424'} />
          </LinearGradient>
        </Defs>
        <Path
          d="M24.9 5.8C29.7 2.2 33.9 4.5 34.8 10.4L37.3 28.3C38 34.9 34.2 37 28.7 35.7L7.7 30.6C1.7 29.2 1.2 24.7 5.6 20.8L24.9 5.8ZM25.6 12.2 10.5 24C9.5 24.8 9.8 25.6 11 25.9L29.1 30.2C30.8 30.6 31.4 29.7 31.1 28.2L28.3 13.2C28 11.5 27 11.2 25.6 12.2Z"
          fill="url(#axiom-bevel)" fillRule="evenodd" stroke={colors.secondary} strokeWidth="0.65" strokeLinejoin="round"
        />
        <Path d="M6.4 22.4 25.8 7.3C29.4 4.6 32.5 5.8 33.1 9.9M12.2 28.1l17.4 4.1c3.2.8 5.1-1 4.7-3.6" fill="none" stroke="#FFFFFF" strokeOpacity={isDark ? 0.55 : 0.43} strokeWidth="0.85" strokeLinecap="round" />
      </Svg>
      <Copy variant="section" style={{ fontSize: 24, letterSpacing: -0.9, flexShrink: 1 }}>Axiom</Copy>
    </View>
  );
}

const scattered = [[28, 38], [71, 48], [108, 28], [152, 51], [52, 91], [98, 78], [134, 101], [22, 113], [85, 17], [158, 89], [122, 62], [43, 64]];

export function DotPlot({ count, layout }: { count: number; layout?: 'groups' | 'grid' }) {
  const { colors } = useTheme();
  const points = layout === 'groups'
    ? [[29, 63], [52, 63], [75, 63], [120, 63], [144, 63]]
    : layout === 'grid'
      ? [[35, 45], [70, 45], [105, 45], [140, 45], [35, 85], [70, 85]]
      : scattered;
  const visible = points.slice(0, count);
  const scale = 134 / 126;
  const dotRadius = 7 * scale;

  return (
    <View style={{ alignSelf: "stretch", alignItems: 'center', backgroundColor: colors.hero, borderColor: colors.heroLine, borderWidth: 1, borderRadius: radius.control }}>
      <View style={{ width: 176 * scale, height: 134 }}>
        {layout === 'groups' && (
          <Svg width="100%" height={134} viewBox="0 0 176 126" accessible={false} style={{ position: 'absolute' }}>
            <Path d="M96 35v56" stroke={colors.heroLine} strokeDasharray="3 4" />
          </Svg>
        )}
        {visible.map(([x, y], index) => (
          <View
            key={`${x},${y}`}
            accessible
            accessibilityRole="image"
            accessibilityLabel="Dot"
            style={{
              position: 'absolute', left: x * scale - dotRadius, top: y * scale - dotRadius,
              width: dotRadius * 2, height: dotRadius * 2, borderRadius: dotRadius,
              backgroundColor: layout === 'groups' && index >= 3 ? colors.muted : colors.secondary,
            }}
          />
        ))}
      </View>
    </View>
  );
}

export function LessonDiagram({ diagram }: { diagram: MathDiagram }) {
  const { colors } = useTheme();
  let label: string;
  let content: React.ReactNode;
  switch (diagram.kind) {
    case 'number-line': {
      const { first, last, start } = diagram;
      const position = (n: number) => 18 + (n - first) * 264 / (last - first);
      label = `Number line from ${first} to ${last}, with ${start} marked.`;
      content = <>
        <Line x1={12} x2={288} y1={46} y2={46} stroke={colors.secondary} />
        {Array.from({ length: last - first + 1 }, (_, index) => {
          const n = first + index, x = position(n);
          return <G key={n}>
            <Line x1={x} x2={x} y1={41} y2={52} stroke={colors.secondary} />
            <SvgText x={x} y={69} fontSize={12} textAnchor="middle" fill={colors.ink}>{n}</SvgText>
            {n === start && <Circle cx={x} cy={33} r={5} fill={colors.secondary} />}
          </G>;
        })}
      </>;
      break;
    }
    case 'parts': {
      const width = 264 / diagram.total;
      label = `${diagram.filled} shaded parts out of ${diagram.total} equal parts.`;
      content = Array.from({ length: diagram.total }, (_, index) => <Rect key={index}
        x={18 + width * index} y={33} width={width - 2} height={46} rx={3}
        fill={index < diagram.filled ? colors.muted : colors.raised} stroke={colors.outline} />);
      break;
    }
    case 'bundles': {
      label = `${diagram.tens} bundles of ten and ${diagram.ones} loose dots.`;
      content = <>
        {Array.from({ length: diagram.tens }, (_, index) => <Rect key={index} x={18 + index * 29} y={18} width={18} height={48} rx={3} fill={colors.muted} />)}
        {Array.from({ length: diagram.ones }, (_, index) => <Circle key={index} cx={27 + index * 29} cy={87} r={5} fill={colors.muted} />)}
      </>;
      break;
    }
    case 'array': {
      label = `${diagram.rows} rows of ${diagram.columns} dots.`;
      content = Array.from({ length: diagram.rows * diagram.columns }, (_, index) => <Circle key={index}
        cx={150 + (index % diagram.columns - (diagram.columns - 1) / 2) * 32}
        cy={54 + (Math.floor(index / diagram.columns) - (diagram.rows - 1) / 2) * 18} r={5} fill={colors.muted} />);
      break;
    }
    case 'triangle': {
      label = `Triangle with a base of ${diagram.base} and a perpendicular height of ${diagram.height}.`;
      content = <>
        <Path d="M44 84 97 16 210 84Z" fill={colors.raised} stroke={colors.muted} strokeWidth={1.5} />
        <Path d="M97 16v68m0-9h9v9" fill="none" stroke={colors.muted} strokeWidth={1.5} />
        <SvgText x={128} y={103} fontSize={12} textAnchor="middle" fill={colors.ink}>{diagram.base} cm</SvgText>
        <SvgText x={106} y={53} fontSize={12} fill={colors.ink}>{diagram.height} cm</SvgText>
      </>;
      break;
    }
  }
  return <Svg width="100%" height={114} viewBox="0 0 300 108" accessible accessibilityRole="image" accessibilityLabel={label}>{content}</Svg>;
}

