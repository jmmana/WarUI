import { themes } from '@warlockcode/warui-themes';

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

const WHITE_RGB: readonly [number, number, number] = [255, 255, 255];
const BLACK_RGB: readonly [number, number, number] = [0, 0, 0];
const DARK_INK_RGB: readonly [number, number, number] = [17, 24, 39];
const MIN_TEXT_CONTRAST = 4.5;
const MIN_NON_TEXT_CONTRAST = 3;

const registeredIntents = new Map<string, string>();
export const intentRegistryChanges = new EventTarget();

function clampByte(value: number): number {
  return Math.round(Math.min(255, Math.max(0, value)));
}

function clampUnit(value: number): number {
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

function splitColorArgs(raw: string): { parts: string[]; alpha?: string } | undefined {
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
      const a = body.length === 4 ? parseHexChannel(body[3]! + body[3]!) / 255 : 1;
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

export function compositeOver(
  fg: RgbaColor,
  bg: readonly [number, number, number],
): [number, number, number] {
  const a = clampUnit(fg.a);
  return [
    clampByte(fg.r * a + bg[0] * (1 - a)),
    clampByte(fg.g * a + bg[1] * (1 - a)),
    clampByte(fg.b * a + bg[2] * (1 - a)),
  ];
}

function srgbToLinear(channel: number): number {
  const c = channel / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function linearToSrgb(linear: number): number {
  const clamped = Math.min(1, Math.max(0, linear));
  const c =
    clamped <= 0.0031308
      ? 12.92 * clamped
      : 1.055 * clamped ** (1 / 2.4) - 0.055;
  return clampByte(c * 255);
}

export function relativeLuminance(rgb: readonly [number, number, number]): number {
  return (
    0.2126 * srgbToLinear(rgb[0]) +
    0.7152 * srgbToLinear(rgb[1]) +
    0.0722 * srgbToLinear(rgb[2])
  );
}

export function wcagContrast(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const high = Math.max(la, lb);
  const low = Math.min(la, lb);
  return (high + 0.05) / (low + 0.05);
}

function rgbToOklch(
  rgb: readonly [number, number, number],
): [number, number, number] {
  const r = srgbToLinear(rgb[0]);
  const g = srgbToLinear(rgb[1]);
  const b = srgbToLinear(rgb[2]);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bk = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.hypot(a, bk);
  const H = C < 1e-6 ? 0 : ((Math.atan2(bk, a) * 180) / Math.PI + 360) % 360;
  return [L, C, H];
}

function oklchToRgb(
  L: number,
  C: number,
  H: number,
): [number, number, number] {
  const rad = (H * Math.PI) / 180;
  const a = C * Math.cos(rad);
  const b = C * Math.sin(rad);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = L - 0.0894841775 * a - 1.291485548 * b;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const bk = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return [linearToSrgb(r), linearToSrgb(g), linearToSrgb(bk)];
}

export function pickContrastLabel(
  background: readonly [number, number, number],
): { rgb: [number, number, number]; ratio: number } {
  const whiteRatio = wcagContrast(WHITE_RGB, background);
  const darkInkRatio = wcagContrast(DARK_INK_RGB, background);
  const blackRatio = wcagContrast(BLACK_RGB, background);
  if (whiteRatio >= blackRatio && whiteRatio >= darkInkRatio) {
    return { rgb: [...WHITE_RGB], ratio: whiteRatio };
  }
  if (darkInkRatio >= MIN_TEXT_CONTRAST) {
    return { rgb: [...DARK_INK_RGB], ratio: darkInkRatio };
  }
  return { rgb: [...BLACK_RGB], ratio: blackRatio };
}

function ensureNonTextBorder(
  L: number,
  C: number,
  H: number,
  surfaceRgb: readonly [number, number, number],
): [number, number, number] {
  const candidate = oklchToRgb(L, C, H);
  if (wcagContrast(candidate, surfaceRgb) >= MIN_NON_TEXT_CONTRAST) {
    return candidate;
  }
  const surfaceLum = relativeLuminance(surfaceRgb);
  const direction = surfaceLum > 0.4 ? -1 : 1;
  let adjustedL = L;
  for (let step = 0; step < 20; step++) {
    adjustedL = clampUnit(adjustedL + direction * 0.05);
    const next = oklchToRgb(adjustedL, C, H);
    if (wcagContrast(next, surfaceRgb) >= MIN_NON_TEXT_CONTRAST) {
      return next;
    }
  }
  return direction < 0 ? [...DARK_INK_RGB] : [...WHITE_RGB];
}

export function surfaceRgbForTheme(
  dark: boolean,
  inverse: boolean,
): [number, number, number] {
  const palette = dark || inverse ? themes.dark : themes.light;
  const parsed = parseButtonColor(palette.surface);
  return parsed ? [parsed.r, parsed.g, parsed.b] : dark || inverse ? [17, 24, 39] : [255, 255, 255];
}

export interface DerivePaletteOptions {
  readonly dark?: boolean;
  readonly inverse?: boolean;
  readonly surfaceColor?: string;
  readonly labelColor?: string;
  readonly contrastMode?: ButtonContrastMode;
  readonly variant?: string;
  readonly intent?: string;
}

/**
 * Deterministically derives a complete button palette from a single base color
 * in the perceptual OKLCH color space, guaranteeing contrast-safe tokens.
 */
export function deriveIntentPalette(
  baseColor: string,
  options: DerivePaletteOptions = {},
): WarButtonIntentPalette | undefined {
  const parsedBase = parseButtonColor(baseColor);
  if (!parsedBase) return undefined;

  const dark = Boolean(options.dark);
  const inverse = Boolean(options.inverse);
  const parsedSurface = options.surfaceColor
    ? parseButtonColor(options.surfaceColor)
    : undefined;
  const surfaceRgb: [number, number, number] = parsedSurface
    ? [parsedSurface.r, parsedSurface.g, parsedSurface.b]
    : surfaceRgbForTheme(dark, inverse);

  const solidRgb = compositeOver(parsedBase, surfaceRgb);
  const [L, C, H] = rgbToOklch(solidRgb);

  const hoverL = L > 0.35 ? clampUnit(L - 0.06) : clampUnit(L + 0.08);
  const activeL = L > 0.35 ? clampUnit(L - 0.12) : clampUnit(L + 0.14);
  const hoverRgb = oklchToRgb(hoverL, C, H);
  const activeRgb = oklchToRgb(activeL, C, H);

  const softBgL = dark || inverse ? 0.24 : 0.94;
  const softBgC = Math.min(C, 0.06);
  const softBgRgb = oklchToRgb(softBgL, softBgC, H);
  const softFgCandidate = oklchToRgb(
    dark || inverse ? 0.9 : 0.28,
    Math.min(C, 0.12),
    H,
  );
  const softFgRgb =
    wcagContrast(softFgCandidate, softBgRgb) >= MIN_TEXT_CONTRAST
      ? softFgCandidate
      : pickContrastLabel(softBgRgb).rgb;

  const borderRgb = ensureNonTextBorder(L, C, H, surfaceRgb);

  const gradFromRgb = oklchToRgb(clampUnit(L + 0.05), C, H);
  const gradToRgb = oklchToRgb(clampUnit(L - 0.07), C, H);

  const mode = options.contrastMode ?? 'auto';
  const bestLabel = pickContrastLabel(solidRgb);
  const parsedManual = options.labelColor
    ? parseButtonColor(options.labelColor)
    : undefined;
  const manualRgb = parsedManual
    ? compositeOver(parsedManual, solidRgb)
    : undefined;

  let chosenRgb = manualRgb ?? bestLabel.rgb;
  let ratio = wcagContrast(chosenRgb, solidRgb);
  let warning: WarButtonContrastWarning | undefined;

  if (ratio < MIN_TEXT_CONTRAST) {
    const offendingFg = rgbToHex(chosenRgb[0], chosenRgb[1], chosenRgb[2]);
    const bgHex = rgbToHex(solidRgb[0], solidRgb[1], solidRgb[2]);
    if (mode === 'enforce') {
      chosenRgb = bestLabel.rgb;
      ratio = bestLabel.ratio;
    }
    warning = {
      ratio: Number(ratio.toFixed(2)),
      required: MIN_TEXT_CONTRAST,
      foreground: offendingFg,
      background: bgHex,
      tokens: ['--war-button-foreground', '--war-button-background'],
      variant: options.variant ?? 'solid',
      intent: options.intent ?? 'custom',
    };
  } else if (manualRgb && mode === 'auto') {
    // Manual override met 4.5:1; keep it.
  }

  return {
    base: rgbToHex(solidRgb[0], solidRgb[1], solidRgb[2]),
    onBase: rgbToHex(chosenRgb[0], chosenRgb[1], chosenRgb[2]),
    hover: rgbToHex(hoverRgb[0], hoverRgb[1], hoverRgb[2]),
    active: rgbToHex(activeRgb[0], activeRgb[1], activeRgb[2]),
    softBg: rgbToHex(softBgRgb[0], softBgRgb[1], softBgRgb[2]),
    softFg: rgbToHex(softFgRgb[0], softFgRgb[1], softFgRgb[2]),
    border: rgbToHex(borderRgb[0], borderRgb[1], borderRgb[2]),
    gradientFrom: rgbToHex(gradFromRgb[0], gradFromRgb[1], gradFromRgb[2]),
    gradientTo: rgbToHex(gradToRgb[0], gradToRgb[1], gradToRgb[2]),
    contrastRatio: Number(ratio.toFixed(2)),
    ...(warning ? { contrastWarning: warning } : {}),
  };
}

export interface GradientContrastEvaluation {
  readonly fromHex: string;
  readonly toHex: string;
  readonly labelHex: string;
  readonly fromRatio: number;
  readonly toRatio: number;
  readonly worstRatio: number;
  readonly warning?: WarButtonContrastWarning;
}

/** Evaluates contrast across both gradient stops and picks or enforces a safe label color. */
export function evaluateGradientContrast(
  fromColor: string,
  toColor: string,
  options: {
    dark?: boolean;
    inverse?: boolean;
    labelColor?: string;
    contrastMode?: ButtonContrastMode;
    intent?: string;
  } = {},
): GradientContrastEvaluation | undefined {
  const fromParsed = parseButtonColor(fromColor);
  const toParsed = parseButtonColor(toColor);
  if (!fromParsed || !toParsed) return undefined;

  const surfaceRgb = surfaceRgbForTheme(
    Boolean(options.dark),
    Boolean(options.inverse),
  );
  const fromRgb = compositeOver(fromParsed, surfaceRgb);
  const toRgb = compositeOver(toParsed, surfaceRgb);

  const whiteWorst = Math.min(
    wcagContrast(WHITE_RGB, fromRgb),
    wcagContrast(WHITE_RGB, toRgb),
  );
  const darkWorst = Math.min(
    wcagContrast(DARK_INK_RGB, fromRgb),
    wcagContrast(DARK_INK_RGB, toRgb),
  );
  const blackWorst = Math.min(
    wcagContrast(BLACK_RGB, fromRgb),
    wcagContrast(BLACK_RGB, toRgb),
  );

  let autoRgb: [number, number, number] = [...WHITE_RGB];
  if (darkWorst > whiteWorst && darkWorst >= MIN_TEXT_CONTRAST) {
    autoRgb = [...DARK_INK_RGB];
  } else if (blackWorst > whiteWorst) {
    autoRgb = [...BLACK_RGB];
  }

  const parsedManual = options.labelColor
    ? parseButtonColor(options.labelColor)
    : undefined;
  const manualRgb = parsedManual
    ? compositeOver(parsedManual, fromRgb)
    : undefined;
  let chosenRgb = manualRgb ?? autoRgb;

  let fromRatio = wcagContrast(chosenRgb, fromRgb);
  let toRatio = wcagContrast(chosenRgb, toRgb);
  let worstRatio = Math.min(fromRatio, toRatio);
  const mode = options.contrastMode ?? 'auto';
  let warning: WarButtonContrastWarning | undefined;

  if (worstRatio < MIN_TEXT_CONTRAST) {
    const offendingFg = rgbToHex(chosenRgb[0], chosenRgb[1], chosenRgb[2]);
    const worstBg = fromRatio <= toRatio ? fromRgb : toRgb;
    if (mode === 'enforce') {
      chosenRgb = autoRgb;
      fromRatio = wcagContrast(chosenRgb, fromRgb);
      toRatio = wcagContrast(chosenRgb, toRgb);
      worstRatio = Math.min(fromRatio, toRatio);
    }
    warning = {
      ratio: Number(worstRatio.toFixed(2)),
      required: MIN_TEXT_CONTRAST,
      foreground: offendingFg,
      background: rgbToHex(worstBg[0], worstBg[1], worstBg[2]),
      tokens: [
        '--war-button-foreground',
        '--war-button-gradient-from',
        '--war-button-gradient-to',
      ],
      variant: 'gradient',
      intent: options.intent ?? 'primary',
    };
  }

  return {
    fromHex: rgbToHex(fromRgb[0], fromRgb[1], fromRgb[2]),
    toHex: rgbToHex(toRgb[0], toRgb[1], toRgb[2]),
    labelHex: rgbToHex(chosenRgb[0], chosenRgb[1], chosenRgb[2]),
    fromRatio: Number(fromRatio.toFixed(2)),
    toRatio: Number(toRatio.toFixed(2)),
    worstRatio: Number(worstRatio.toFixed(2)),
    ...(warning ? { warning } : {}),
  };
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
  intentRegistryChanges.dispatchEvent(new CustomEvent('change', { detail: '' }));
}

function editDistance(a: string, b: string): number {
  const rows = a.length + 1;
  const cols = b.length + 1;
  const dp = Array.from({ length: rows }, () => new Array<number>(cols).fill(0));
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
