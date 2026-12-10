import { html, nothing, type TemplateResult } from 'lit';
import type { BuiltinButtonIntent } from './button-colors.js';

export const BUTTON_INTENT_ICONS: Readonly<
  Record<BuiltinButtonIntent, string>
> = {
  primary: 'M12 5v14M5 12h14',
  secondary: 'M4 7h16M4 12h16M4 17h10',
  neutral: 'M5 12h14',
  success: 'm6 12 4 4 8-8',
  warning: 'M12 3 2.5 20h19L12 3Zm0 6v5m0 3h.01',
  danger: 'm9 9 6 6m0-6-6 6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
  info: 'M12 10v6m0-8h.01M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
};

const NAMED_START_ICONS: Map<string, string> = new Map([
  ...Object.entries(BUTTON_INTENT_ICONS),
  ['plus', 'M12 5v14M5 12h14'],
  ['add', 'M12 5v14M5 12h14'],
  ['check', 'm6 12 4 4 8-8'],
  ['error', 'm9 9 6 6m0-6-6 6M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z'],
  ['close', 'm6 6 12 12M18 6 6 18'],
  ['arrow-right', 'M5 12h14m-6-6 6 6-6 6'],
  ['arrow-left', 'M19 12H5m6-6-6 6 6 6'],
  ['chevron-right', 'm9 6 6 6-6 6'],
  ['chevron-left', 'm15 6-6 6 6 6'],
]);

const DIRECTIONAL_ICONS = new Set([
  'arrow-right',
  'arrow-left',
  'chevron-right',
  'chevron-left',
]);

function renderSvgPath(path: string, directional = false): TemplateResult {
  return html`<svg
    part="intent-icon"
    ?data-directional=${directional}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="2"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d=${path}></path>
  </svg>`;
}

export function renderButtonStartGraphic(
  startIcon: string | undefined,
  intentIcon: boolean,
  resolvedIntent: string,
): TemplateResult | typeof nothing {
  const custom = typeof startIcon === 'string' ? startIcon.trim() : '';
  if (custom) {
    const path = NAMED_START_ICONS.get(custom);
    const directional = DIRECTIONAL_ICONS.has(custom);
    return path
      ? renderSvgPath(path, directional)
      : html`<span part="intent-icon" aria-hidden="true">${custom}</span>`;
  }
  if (!intentIcon) return nothing;
  const path = Object.hasOwn(BUTTON_INTENT_ICONS, resolvedIntent)
    ? BUTTON_INTENT_ICONS[resolvedIntent as BuiltinButtonIntent]
    : undefined;
  return path ? renderSvgPath(path) : nothing;
}

/** Add named icons (SVG path data) that every button can use by name. */
export function registerButtonIcons(
  icons: Readonly<Record<string, string>>,
): void {
  for (const [name, path] of Object.entries(icons))
    NAMED_START_ICONS.set(name, path);
}

/** True when `name` resolves to a built-in or registered icon. */
export function hasButtonIcon(name: string): boolean {
  return NAMED_START_ICONS.has(name);
}

/** Number of icon definitions shared by all buttons. */
export function buttonIconCount(): number {
  return NAMED_START_ICONS.size;
}
