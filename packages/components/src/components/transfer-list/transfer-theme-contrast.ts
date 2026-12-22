import type { WarTransferTokenKey } from './transfer-theme-tokens.js';

// ---- contrast ---------------------------------------------------------------

export type TransferRgb = readonly [number, number, number];

const getLin = (c: number): number => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

/** Gets transfer luminance. */
export const getTransferLuminance = (c: TransferRgb): number =>
  0.2126 * getLin(c[0]) + 0.7152 * getLin(c[1]) + 0.0722 * getLin(c[2]);

/** WCAG 2.x contrast ratio between two colours. */
export function getTransferContrastRatio(a: TransferRgb, b: TransferRgb): number {
  const x = getTransferLuminance(a);
  const y = getTransferLuminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

/** The token pairs a theme must keep legible. */
export const transferContrastPairs: ReadonlyArray<{
  fg: WarTransferTokenKey;
  bg: WarTransferTokenKey;
  min: number;
  label: string;
}> = [
  { fg: 'text', bg: 'surface', min: 4.5, label: 'Text on panel' },
  { fg: 'muted', bg: 'surface', min: 4.5, label: 'Secondary text on panel' },
  { fg: 'onAccent', bg: 'accent', min: 4.5, label: 'Selected row text' },
  { fg: 'focusRingColor', bg: 'surface', min: 3, label: 'Focus ring on panel' },
  { fg: 'border', bg: 'surface', min: 3, label: 'Border on panel' },
  { fg: 'danger', bg: 'surface', min: 4.5, label: 'Error text on panel' },
];

export interface TransferContrastRow {
  label: string;
  fg: string;
  bg: string;
  ratio: number;
  min: number;
  pass: boolean;
}

/** Gets transfer contrast report. */
export function getTransferContrastReport(
  resolve: (key: WarTransferTokenKey) => TransferRgb,
): TransferContrastRow[] {
  return transferContrastPairs.map((p) => {
    const ratio =
      Math.round(getTransferContrastRatio(resolve(p.fg), resolve(p.bg)) * 100) /
      100;
    return {
      label: p.label,
      fg: p.fg,
      bg: p.bg,
      ratio,
      min: p.min,
      pass: ratio >= p.min,
    };
  });
}

/** Gets transfer contrast csv. */
export const getTransferContrastCsv = (
  rows: readonly TransferContrastRow[],
): string =>
  [
    'label,fg,bg,ratio,min,pass',
    ...rows.map(
      (r) => `${r.label},${r.fg},${r.bg},${r.ratio},${r.min},${r.pass}`,
    ),
  ].join('\n');

/** Every theme x scheme x state combination of the preview matrix. */
export function getTransferPreviewMatrix(
  themes: readonly string[] = ['light', 'dark', 'high-contrast'],
  states: readonly string[] = [
    'default',
    'hover',
    'focus',
    'selected',
    'disabled',
  ],
): Array<{ theme: string; state: string }> {
  return themes.flatMap((theme) => states.map((state) => ({ theme, state })));
}
