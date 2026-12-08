/** Palettes, color rules and patterns of `war-bar-chart`, all from theme tokens. */
import { svg } from 'lit';
import type { WarBarChartColorRule } from './bar-chart-types.js';

const token = (name: string) => `var(--war-color-${name})`;
const mix = (name: string, share: number) =>
  `color-mix(in srgb, ${token(name)} ${share}%, ${token('surface')})`;

export const palettes = {
  default: ['primary', 'success', 'warning', 'danger', 'info', 'secondary'].map(
    token,
  ),
  status: ['success', 'warning', 'danger', 'info'].map(token),
  cool: ['primary', 'info', 'success', 'secondary'].map(token),
  mono: [100, 72, 50, 32].map((share) => mix('primary', share)),
} as const;

export function ruleFor<T extends WarBarChartColorRule>(
  value: number,
  rules: readonly T[],
): T | undefined {
  return rules.find((rule) => {
    const [low, high] = Array.isArray(rule.value)
      ? rule.value
      : [rule.value, rule.value];
    if (rule.op === 'lt') return value < low;
    if (rule.op === 'lte') return value <= low;
    if (rule.op === 'gt') return value > low;
    if (rule.op === 'gte') return value >= low;
    if (rule.op === 'eq') return value === low;
    return value >= low && value <= high;
  });
}

export type Pattern =
  'diagonal' | 'dots' | 'horizontal' | 'vertical' | 'backslash' | 'grid';

export function renderPattern(id: string, kind: Pattern, color: string) {
  const turn = { diagonal: 45, backslash: -45, vertical: 90 }[kind as string];
  return svg`<pattern id=${id} width="8" height="8" patternUnits="userSpaceOnUse"
    patternTransform="rotate(${turn ?? 0})">
    <rect width="8" height="8" style="fill:${color}"></rect>
    ${
      kind === 'dots'
        ? svg`<circle class="pattern-ink" cx="4" cy="4" r="2"></circle>`
        : svg`<rect class="pattern-ink" width="8" height="3"></rect>${
            kind === 'grid'
              ? svg`<rect class="pattern-ink" width="3" height="8"></rect>`
              : ''
          }`
    }
  </pattern>`;
}
