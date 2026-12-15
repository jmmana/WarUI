export type ButtonContrastMode = 'auto' | 'enforce' | 'off';

export interface RgbaColor {
  readonly r: number;
  readonly g: number;
  readonly b: number;
  readonly a: number;
}

export interface WarButtonContrastWarning {
  readonly ratio: number;
  readonly required: number;
  readonly foreground: string;
  readonly background: string;
  readonly tokens: readonly string[];
  readonly variant: string;
  readonly intent: string;
}

export interface WarButtonIntentPalette {
  readonly base: string;
  readonly onBase: string;
  readonly hover: string;
  readonly active: string;
  readonly softBg: string;
  readonly softFg: string;
  readonly border: string;
  readonly gradientFrom: string;
  readonly gradientTo: string;
  readonly contrastRatio: number;
  readonly contrastWarning?: WarButtonContrastWarning;
}

export const BUILTIN_BUTTON_INTENTS = [
  'primary',
  'secondary',
  'neutral',
  'success',
  'warning',
  'danger',
  'info',
] as const;

export type BuiltinButtonIntent = (typeof BUILTIN_BUTTON_INTENTS)[number];

const registeredIntents = new Map<string, string>();
export const intentRegistryChanges = new EventTarget();

export function clampByte(value: number): number {
  return Math.round(Math.min(255, Math.max(0, value)));
}

export function clampUnit(value: number): number {
  return Math.min(1, Math.max(0, value));
}

export function rgbToHex(r: number, g: number, b: number): string {
  const prefix = String.fromCharCode(35);
  return (
    prefix +
    [r, g, b]
      .map((channel) => clampByte(channel).toString(16).padStart(2, '0'))
      .join('')
  );
}

function parseHexChannel(pair: string): number {
  return Number.parseInt(pair, 16);
}

function parseNumericAlpha(token: string | undefined): number | undefined {
  if (token === undefined) return 1;
  const trimmed = token.trim();
  if (!trimmed) return undefined;
  if (trimmed.endsWith('%')) {
    const pct = Number(trimmed.slice(0, -1));
    return Number.isFinite(pct) ? clampUnit(pct / 100) : undefined;
  }
  const num = Number(trimmed);
  return Number.isFinite(num) ? clampUnit(num) : undefined;
}

function parseRgbComponent(token: string): number | undefined {
  const trimmed = token.trim();
  if (!trimmed) return undefined;
  if (trimmed.endsWith('%')) {
    const pct = Number(trimmed.slice(0, -1));
    return Number.isFinite(pct) ? clampByte((pct / 100) * 255) : undefined;
  }
  const num = Number(trimmed);
  return Number.isFinite(num) ? clampByte(num) : undefined;
}

function parseHueDegrees(token: string): number | undefined {
  const trimmed = token.trim().toLowerCase();
  if (!trimmed) return undefined;
  let value: number;
  if (trimmed.endsWith('deg')) {
    value = Number(trimmed.slice(0, -3));
  } else if (trimmed.endsWith('rad')) {
    value = (Number(trimmed.slice(0, -3)) * 180) / Math.PI;
  } else if (trimmed.endsWith('grad')) {
    value = Number(trimmed.slice(0, -4)) * 0.9;
  } else if (trimmed.endsWith('turn')) {
    value = Number(trimmed.slice(0, -4)) * 360;
  } else {
    value = Number(trimmed);
  }
  if (!Number.isFinite(value)) return undefined;
  return ((value % 360) + 360) % 360;
}

function parsePercent(token: string): number | undefined {
  const trimmed = token.trim();
  if (!trimmed.endsWith('%')) return undefined;
  const num = Number(trimmed.slice(0, -1));
  return Number.isFinite(num) ? clampUnit(num / 100) : undefined;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let r1 = 0;
  let g1 = 0;
  let b1 = 0;
  if (h < 60) [r1, g1, b1] = [c, x, 0];
  else if (h < 120) [r1, g1, b1] = [x, c, 0];
  else if (h < 180) [r1, g1, b1] = [0, c, x];
  else if (h < 240) [r1, g1, b1] = [0, x, c];
  else if (h < 300) [r1, g1, b1] = [x, 0, c];
  else [r1, g1, b1] = [c, 0, x];
  return [
    clampByte((r1 + m) * 255),
    clampByte((g1 + m) * 255),
    clampByte((b1 + m) * 255),
  ];
}

function splitColorArgs(
  raw: string,
): { parts: string[]; alpha?: string } | undefined {
  const slashIdx = raw.indexOf('/');
  const main = slashIdx >= 0 ? raw.slice(0, slashIdx).trim() : raw.trim();
  const alpha = slashIdx >= 0 ? raw.slice(slashIdx + 1).trim() : undefined;
  const parts = main.includes(',')
    ? main.split(',').map((s) => s.trim())
    : main.split(/\s+/).map((s) => s.trim());
  if (slashIdx >= 0 && parts.length !== 3) return undefined;
  if (slashIdx < 0 && parts.length === 4) {
    return { parts: parts.slice(0, 3), alpha: parts[3] };
  }
  if (parts.length !== 3) return undefined;
  return { parts, alpha };
}

/** Parses `#rgb`, `#rgba`, `#rrggbb`, `#rrggbbaa`, `rgb(...)`, `rgba(...)`, `hsl(...)`, or `hsla(...)`. */
export function parseButtonColor(input: unknown): RgbaColor | undefined {
  if (typeof input !== 'string') return undefined;
  const trimmed = input.trim();
  if (!trimmed) return undefined;

  if (trimmed.charCodeAt(0) === 35) {
    const body = trimmed.slice(1);
    if (!/^[0-9a-f]+$/i.test(body)) return undefined;
    if (body.length === 3 || body.length === 4) {
      const r = parseHexChannel(body[0]! + body[0]!);
      const g = parseHexChannel(body[1]! + body[1]!);
      const b = parseHexChannel(body[2]! + body[2]!);
      const a =
        body.length === 4 ? parseHexChannel(body[3]! + body[3]!) / 255 : 1;
      return { r, g, b, a };
    }
    if (body.length === 6 || body.length === 8) {
      const r = parseHexChannel(body.slice(0, 2));
      const g = parseHexChannel(body.slice(2, 4));
      const b = parseHexChannel(body.slice(4, 6));
      const a = body.length === 8 ? parseHexChannel(body.slice(6, 8)) / 255 : 1;
      return { r, g, b, a };
    }
    return undefined;
  }

  const lower = trimmed.toLowerCase();
  const open = lower.indexOf('(');
  const close = lower.lastIndexOf(')');
  if (open <= 0 || close !== lower.length - 1) return undefined;
  const fn = lower.slice(0, open).trim();
  const parsed = splitColorArgs(lower.slice(open + 1, close));
  if (!parsed) return undefined;
  const a = parseNumericAlpha(parsed.alpha);
  if (a === undefined) return undefined;

  if (fn === 'rgb' || fn === 'rgba') {
    const r = parseRgbComponent(parsed.parts[0]!);
    const g = parseRgbComponent(parsed.parts[1]!);
    const b = parseRgbComponent(parsed.parts[2]!);
    if (r === undefined || g === undefined || b === undefined) return undefined;
    return { r, g, b, a };
  }

  if (fn === 'hsl' || fn === 'hsla') {
    const h = parseHueDegrees(parsed.parts[0]!);
    const s = parsePercent(parsed.parts[1]!);
    const l = parsePercent(parsed.parts[2]!);
    if (h === undefined || s === undefined || l === undefined) return undefined;
    const [r, g, b] = hslToRgb(h, s, l);
    return { r, g, b, a };
  }

  return undefined;
}

/**
 * Registers a named custom intent from a single color so any `<war-button intent="...">`
 * can reference it like a built-in intent.
 */
export function registerIntent(name: string, color: string): boolean {
  if (typeof name !== 'string') return false;
  const normalized = name.trim();
  if (
    !normalized ||
    !/^[a-z][a-z0-9-]*$/.test(normalized) ||
    normalized === 'custom' ||
    (BUILTIN_BUTTON_INTENTS as readonly string[]).includes(normalized)
  ) {
    return false;
  }
  if (!parseButtonColor(color)) return false;
  registeredIntents.set(normalized, color.trim());
  intentRegistryChanges.dispatchEvent(
    new CustomEvent('change', { detail: normalized }),
  );
  return true;
}

/** Returns the registered base color for a custom intent name, if any. */
export function getRegisteredIntent(name: string): string | undefined {
  return registeredIntents.get(name);
}

/** Clears registered custom intents (intended for isolated test cleanup). */
export function clearRegisteredIntents(): void {
  registeredIntents.clear();
  intentRegistryChanges.dispatchEvent(
    new CustomEvent('change', { detail: '' }),
  );
}

function editDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = Array.from({ length: rows }, () =>
    new Array<number>(cols).fill(0),
  );
  for (let i = 0; i < rows; i++) dp[i]![0] = i;
  for (let j = 0; j < cols; j++) dp[0]![j] = j;
  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i]![j] = Math.min(
        dp[i - 1]![j]! + 1,
        dp[i]![j - 1]! + 1,
        dp[i - 1]![j - 1]! + cost,
      );
    }
  }
  return dp[a.length]![b.length]!;
}

/** Returns the closest valid candidate for misspelling/case-mismatch suggestions. */
export function closestOption(
  value: string,
  candidates: readonly string[],
): string | undefined {
  const lower = value.trim().toLowerCase();
  if (!lower) return undefined;
  let best: string | undefined;
  let bestDist = Infinity;
  for (const candidate of candidates) {
    if (candidate === lower) return candidate;
    const dist = editDistance(lower, candidate.toLowerCase());
    if (dist < bestDist) {
      bestDist = dist;
      best = candidate;
    }
  }
  const threshold = Math.max(2, Math.floor(lower.length / 2));
  return bestDist <= threshold ? best : undefined;
}
