import { lessons } from './curriculum';

// Sample several strands per unit. Placement satisfies the learning path but does not certify mastery.
const unitSkills = {
  F: ['F03', 'F06', 'F10', 'F12', 'F17', 'F21', 'F23', 'F25'],
  A: ['A11', 'A17', 'A35', 'A39', 'A49', 'A54', 'A59', 'A61'],
  R: ['R04', 'R08', 'R12', 'R16', 'R19', 'R24', 'R27', 'R29'],
  P: ['P04', 'P06', 'P08', 'P11', 'P15', 'P17', 'P19', 'P20'],
  N: ['N02', 'N04', 'N05', 'N07', 'N08', 'N10'],
  L: ['L05', 'L06', 'L10', 'L11', 'L15', 'L18'],
  G: ['G03', 'G06', 'G07', 'G08', 'G11', 'G16'],
  S: ['S04', 'S08', 'S12', 'S14', 'S16', 'S17'],
  X: ['X03', 'X05', 'X09', 'X12', 'X15', 'X17', 'X18'],
  Q: ['Q02', 'Q03', 'Q05', 'Q07', 'Q08', 'Q09', 'Q10', 'Q11'],
} as const;

const benchmarkPrefix = 'unit-placement-v1:';
export const placementQuestionsPerSkill = 2;

export function getUnitPlacement(unit: string) {
  if (!Object.prototype.hasOwnProperty.call(unitSkills, unit)) return undefined;
  const skills = unitSkills[unit as keyof typeof unitSkills];
  const unitLessons = lessons.filter((lesson) => lesson.worldId === unit);
  const credit = unitLessons.map((lesson) => lesson.id);
  const unitIds = new Set(credit);
  const prerequisites = [...new Set(unitLessons.flatMap((lesson) => lesson.prerequisites).filter((id) => !unitIds.has(id)))];

  return { unit, skills, credit, prerequisites, benchmark: `${benchmarkPrefix}${unit}` };
}

export function getPlacementUnit(benchmark?: string) {
  if (!benchmark?.startsWith(benchmarkPrefix)) return undefined;
  return getUnitPlacement(benchmark.slice(benchmarkPrefix.length));
}
