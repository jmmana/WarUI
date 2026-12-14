export type WarGridCompatibilityProfile = 'warui' | 'spreadsheet';

export interface WarGridCompatDifference {
  readonly behaviour: string;
  readonly warui: string;
  readonly spreadsheet: string;
  readonly rationale: string;
}

export const gridCompatDifferences: readonly WarGridCompatDifference[] = [
  {
    behaviour: 'text + number',
    warui: '#VALUE!',
    spreadsheet: 'coerces numeric text',
    rationale: 'Explicit types avoid silent coercion',
  },
  {
    behaviour: 'empty cell in comparison',
    warui: 'null',
    spreadsheet: '0 or empty text',
    rationale: 'Empty is not zero',
  },
];

/** Evaluates an addition under the selected profile; only documented behaviours differ. */
export function compatAdd(
  a: unknown,
  b: unknown,
  profile: WarGridCompatibilityProfile,
): number | string {
  const num = (v: unknown) =>
    typeof v === 'number'
      ? v
      : profile === 'spreadsheet' &&
          typeof v === 'string' &&
          v.trim() !== '' &&
          !Number.isNaN(Number(v))
        ? Number(v)
        : undefined;
  const x = num(a);
  const y = num(b);
  return x === undefined || y === undefined ? '#VALUE!' : x + y;
}

/** Report listing each documented difference with rationale. */
export function getCompatibilityReport(): string {
  return gridCompatDifferences
    .map(
      (d) =>
        `${d.behaviour}: warui=${d.warui}; spreadsheet=${d.spreadsheet} (${d.rationale})`,
    )
    .join('\n');
}
