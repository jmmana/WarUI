
import { transferTokenInventory, handleCamel, handleTransferTokenName, TOKEN_KEYS } from './transfer-theme-tokens.js';
import type { WarTransferTokenOverrides, WarTransferTokenKey } from './transfer-theme-tokens.js';

// ---- theme exchange ---------------------------------------------------------

export type TransferThemeFormat = 'css' | 'json' | 'ts';

/** Handles transfer theme export. */
export function handleTransferThemeExport(
  tokens: WarTransferTokenOverrides,
  format: TransferThemeFormat = 'css',
  selector = 'war-transfer-list',
): string {
  const entries = Object.entries(tokens).filter(
    ([, v]) => v !== undefined,
  ) as Array<[WarTransferTokenKey, string]>;
  if (format === 'json') {
    const out: Record<string, { $value: string; $type: string }> = {};
    for (const [k, v] of entries) {
      const meta = transferTokenInventory.find((x) => handleCamel(x.name) === k);
      out[k] = { $value: v, $type: meta?.category ?? 'color' };
    }
    return JSON.stringify({ transfer: out }, null, 2);
  }
  if (format === 'ts')
    return `export const theme = ${JSON.stringify(Object.fromEntries(entries), null, 2)} as const;\n`;
  return `${selector} {\n${entries.map(([k, v]) => `  ${handleTransferTokenName(k)}: ${v};`).join('\n')}\n}\n`;
}

/** Handles transfer theme import. */
export function handleTransferThemeImport(source: string): WarTransferTokenOverrides {
  const known = new Set<string>(TOKEN_KEYS);
  const out: Record<string, string> = {};
  const text = source.trim();
  if (text.startsWith('{')) {
    const data = JSON.parse(text) as {
      transfer?: Record<string, { $value?: string }>;
    };
    for (const [k, v] of Object.entries(data.transfer ?? {}))
      if (known.has(k) && typeof v.$value === 'string') out[k] = v.$value;
    return out;
  }
  for (const m of text.matchAll(/--war-transfer-([a-z-]+):\s*([^;]+);/g)) {
    const key = handleCamel(`--war-transfer-${m[1] ?? ''}`);
    if (known.has(key)) out[key] = (m[2] ?? '').trim();
  }
  return out;
}

/** Handles transfer theme to query. */
export const handleTransferThemeToQuery = (
  tokens: WarTransferTokenOverrides,
): string => new URLSearchParams(Object.entries(tokens)).toString();

/** Handles transfer theme from query. */
export function handleTransferThemeFromQuery(
  query: string,
): WarTransferTokenOverrides {
  const known = new Set<string>(TOKEN_KEYS);
  const out: Record<string, string> = {};
  for (const [k, v] of new URLSearchParams(query)) if (known.has(k)) out[k] = v;
  return out;
}

// ---- contrast ---------------------------------------------------------------

export type TransferRgb = readonly [number, number, number];

const handleLin = (c: number): number => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

/** Handles transfer luminance. */
export const handleTransferLuminance = (c: TransferRgb): number =>
  0.2126 * handleLin(c[0]) + 0.7152 * handleLin(c[1]) + 0.0722 * handleLin(c[2]);

/** WCAG 2.x contrast ratio between two colours. */
export function handleTransferContrastRatio(a: TransferRgb, b: TransferRgb): number {
  const x = handleTransferLuminance(a);
  const y = handleTransferLuminance(b);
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

/** Handles transfer contrast report. */
export function handleTransferContrastReport(
  resolve: (key: WarTransferTokenKey) => TransferRgb,
): TransferContrastRow[] {
  return transferContrastPairs.map((p) => {
    const ratio =
      Math.round(handleTransferContrastRatio(resolve(p.fg), resolve(p.bg)) * 100) /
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

/** Handles transfer contrast csv. */
export const handleTransferContrastCsv = (
  rows: readonly TransferContrastRow[],
): string =>
  [
    'label,fg,bg,ratio,min,pass',
    ...rows.map(
      (r) => `${r.label},${r.fg},${r.bg},${r.ratio},${r.min},${r.pass}`,
    ),
  ].join('\n');

/** Every theme x scheme x state combination of the preview matrix. */
export function handleTransferPreviewMatrix(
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

// ---- Tailwind ---------------------------------------------------------------

/** A Tailwind preset whose theme keys reference the CSS variables. */
export const warTransferTailwindPreset = {
  theme: {
    extend: {
      colors: Object.fromEntries(
        transferTokenInventory
          .filter((x) => x.category === 'color')
          .map((x) => [
            `war-transfer-${handleCamel(x.name).replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`,
            `var(${x.name})`,
          ]),
      ),
      spacing: Object.fromEntries(
        transferTokenInventory
          .filter((x) => x.category === 'space')
          .map((x) => [
            x.name.replace('--war-transfer-', 'war-transfer-'),
            `var(${x.name})`,
          ]),
      ),
      borderRadius: { 'war-transfer': 'var(--war-transfer-radius)' },
    },
  },
} as const;
