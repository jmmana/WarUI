/** Machine-readable demo controls, generated source and shareable URL state. */
export interface DemoControl {
  propPath: string;
  type: 'boolean' | 'number' | 'select' | 'text';
  label: string;
  description: string;
  default: unknown;
  options?: string[];
  min?: number;
  max?: number;
}
export type DemoControlSchema = DemoControl[];

export const demoSchema: DemoControlSchema = [
  {
    propPath: 'layout',
    type: 'select',
    label: 'Layout',
    description: 'How series share the category slot.',
    default: 'grouped',
    options: ['grouped', 'stacked', 'percent', 'overlapped'],
  },
  {
    propPath: 'barPadding',
    type: 'number',
    label: 'Bar padding',
    description: 'Gap between bars as a share of the slot.',
    default: 0.2,
    min: 0,
    max: 1,
  },
  {
    propPath: 'ariaLabel',
    type: 'text',
    label: 'Aria label',
    description: 'Accessible name of the chart.',
    default: '',
  },
];

/** Clamps a value to the control's extremes, so every knob renders safely. */
export function clampControl(control: DemoControl, value: unknown): unknown {
  if (control.type !== 'number') return value;
  const n = Number(value);
  if (Number.isNaN(n)) return control.default;
  return Math.min(control.max ?? n, Math.max(control.min ?? n, n));
}

/** Props that differ from their defaults, unless `all` is set. */
export function changedProps(
  values: Record<string, unknown>,
  schema: DemoControlSchema = demoSchema,
  all = false,
): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const control of schema) {
    const value = values[control.propPath] ?? control.default;
    if (all || value !== control.default) out[control.propPath] = value;
  }
  return out;
}

export type DemoFramework = 'react' | 'vue' | 'angular' | 'html';

export function generateCode(
  framework: DemoFramework,
  values: Record<string, unknown>,
  all = false,
): string {
  const props = changedProps(values, demoSchema, all);
  const entries = Object.entries(props);
  const attr = (k: string, v: unknown) =>
    typeof v === 'string'
      ? `${k}="${v}"`
      : framework === 'react'
        ? `${k}={${JSON.stringify(v)}}`
        : `:${k}="${JSON.stringify(v)}"`;
  if (framework === 'angular' || framework === 'html') {
    const a = entries.map(([k, v]) =>
      typeof v === 'string' ? `${k}="${v}"` : `[${k}]="${JSON.stringify(v)}"`,
    );
    const tag =
      framework === 'html' ? 'war-bar-chart' : 'war-bar-chart-angular';
    return `<${tag} [data]="data" categoryKey="month" valueKey="sales" ${a.join(' ')} />`.replace(
      ' />',
      ' />',
    );
  }
  const tag = 'WarBarChart';
  const body = [
    'data={data}'.replace(
      '={data}',
      framework === 'vue' ? ':data="data"' : '={data}',
    ),
    'categoryKey="month"',
    'valueKey="sales"',
    ...entries.map(([k, v]) => attr(k, v)),
  ].join(' ');
  return `<${tag} ${body} />`;
}

/** Lossless URL state; large configs are flagged so callers can compress. */
export const urlLimit = 1800;
export function encodeState(state: unknown): string {
  return encodeURIComponent(JSON.stringify(state));
}
export function decodeState(text: string): unknown {
  try {
    return JSON.parse(decodeURIComponent(text));
  } catch {
    return undefined;
  }
}
export function needsCompression(encoded: string): boolean {
  return encoded.length > urlLimit;
}
