import { WAR_TONES, enumOr, type WarTone } from '../../base/variants.js';

export const ALERT_POLITENESS = ['polite', 'assertive', 'off'] as const;
export type WarAlertPoliteness = (typeof ALERT_POLITENESS)[number];

/** Semantic color family, decorative glyph, and announcement timing. */
export interface WarAlertSeverity {
  tone: WarTone;
  icon: string;
  politeness: WarAlertPoliteness;
  label?: string;
}

const builtin = {
  info: { tone: 'info', icon: 'info', politeness: 'polite' },
  success: { tone: 'success', icon: 'check', politeness: 'polite' },
  warning: { tone: 'warning', icon: 'warning', politeness: 'assertive' },
  error: { tone: 'danger', icon: 'error', politeness: 'assertive' },
  neutral: { tone: 'neutral', icon: 'neutral', politeness: 'polite' },
} as const satisfies Record<string, WarAlertSeverity>;

export type WarAlertBuiltinSeverity = keyof typeof builtin;
type Entry = Readonly<WarAlertSeverity>;

/** Frozen registry of severities, seeded with the built-in ones. */
const contents = new Map<string, Entry>(
  Object.entries(builtin).map(([name, entry]) => [name, Object.freeze(entry)]),
);
export const severityChanges = new EventTarget();

export function knownSeverities(): ReadonlyMap<string, Entry> {
  return new Map(contents);
}

/** Registry entry of a severity name, falling back to `info`. */
export function severityFor(name: string): Entry {
  return contents.get(name) ?? builtin.info;
}

/** The name itself when it is a registered severity, `info` otherwise. */
export function resolvedName(name: string | undefined): string {
  return name && contents.has(name) ? name : 'info';
}

export function defineSeverity(
  name: string,
  definition: WarAlertSeverity,
): boolean {
  if (
    typeof name !== 'string' ||
    !/^[a-z][a-z0-9-]*$/.test(name) ||
    contents.has(name) ||
    !definition ||
    typeof definition !== 'object'
  )
    return false;
  const tone = enumOr(definition.tone, WAR_TONES, undefined);
  const politeness = enumOr(definition.politeness, ALERT_POLITENESS, undefined);
  const icon =
    typeof definition.icon === 'string' ? definition.icon.trim() : '';
  if (!tone || !politeness || !icon) return false;
  const label =
    typeof definition.label === 'string' ? definition.label.trim() : '';
  contents.set(
    name,
    Object.freeze({ tone, icon, politeness, ...(label ? { label } : {}) }),
  );
  severityChanges.dispatchEvent(new CustomEvent('change', { detail: name }));
  return true;
}

// The icon names are shared by icon overrides and severity registration.
export const ALERT_ICONS: ReadonlyMap<string, string> = new Map([
  ['info', 'M12 10v6m0-8h.01 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z'],
  ['check', 'm7 12 3 3 7-7 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z'],
  ['warning', 'M12 3 2.5 20h19L12 3Zm0 6v5m0 3h.01'],
  ['error', 'm9 9 6 6m0-6-6 6 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z'],
  ['neutral', 'M8 12h8 M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z'],
]);
