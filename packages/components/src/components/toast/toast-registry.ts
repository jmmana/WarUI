import type { ToasterStore } from './toast-store-class.js';
import type { WarToastClock, WarToasterConfig } from './toast-store-config.js';
import type { WarToastOptions } from './toast-store-options.js';
import type {
  WarToastContent, WarToastDismissReason, WarToastRenderer,
  WarToastType, WarToastTypeDefinition, WarToastTypeName,
} from './toast-store-types.js';
import { warnToast } from './toast-warnings.js';
import { DEFAULT_SCHEMES } from './toast-security.js';

export const customTypes = new Map<string, WarToastTypeDefinition>();

/** Adds a semantic type that works like the built-in ones. */
export function registerType(
  name: string,
  definition: WarToastTypeDefinition,
): void {
  if (TYPES.includes(name as WarToastType)) {
    warnToast(
      'WT-W012',
      `"${name}" is a built-in type and cannot be replaced.`,
    );
    return;
  }
  customTypes.set(name, Object.freeze({ ...definition }));
}

/** Executes unregisterType. */
export function unregisterType(name: string): boolean {
  return customTypes.delete(name);
}

/** Executes getRegisteredTypes. */
export function getRegisteredTypes(): readonly string[] {
  return [...customTypes.keys()];
}

/** Executes tokenStyle. */
export function tokenStyle(tokens: Record<string, string> | undefined): string {
  if (!tokens) return '';
  return Object.entries(tokens)
    .filter(([, value]) => !/[;{}]/.test(value))
    .map(
      ([key, value]) =>
        `${key === 'tone' ? '--tone' : key.startsWith('--') ? key : `--${key}`}:${value}`,
    )
    .join(';');
}

export const TYPES: readonly WarToastType[] = [
  'neutral',
  'info',
  'success',
  'warning',
  'error',
  'loading',
];

/** Executes clampProgress. */
export function clampProgress(value: number | null | undefined) {
  if (value === undefined || value === null || Number.isNaN(value))
    return value === null ? null : undefined;
  return Math.min(100, Math.max(0, value));
}

export const warnedTypes = new Set<string>();

/** Case-insensitive; an unknown type falls back to `neutral` with one warning. */
export function normalizeType(value: unknown): WarToastTypeName {
  if (value === undefined || value === null || value === '') return 'neutral';
  const key = typeof value === 'string' ? value : '';
  const found = TYPES.find((t) => t === key.toLowerCase());
  if (found) return found;
  if (customTypes.has(key)) return key;
  if (!warnedTypes.has(key || typeof value)) {
    warnedTypes.add(key || typeof value);
    warnToast(
      'WT-W001',
      `Unknown toast type "${key || typeof value}"; using "neutral".`,
    );
  }
  return 'neutral';
}

/** What a render function or template receives. */

export const templates = new Map<string, WarToastRenderer>();

/** Names a render function so `template: 'name'` can reuse it. */
export function registerTemplate(
  name: string,
  renderer: WarToastRenderer,
): void {
  templates.set(name, renderer);
}

/** Executes unregisterTemplate. */
export function unregisterTemplate(name: string): boolean {
  return templates.delete(name);
}

/** Executes getTemplate. */
export function getTemplate(name: string): WarToastRenderer | undefined {
  return templates.get(name);
}


export const defaults: WarToasterConfig = {
  defaultDuration: 4000,
  durationByType: {},
  maxVisible: 5,
  queueOverflow: 'queue',
  dedupeWindow: 5000,
  groupThreshold: 0,
  hookTimeout: 3000,
  enterDuration: 150,
  exitDuration: 150,
  bufferBeforeMount: true,
  minDuration: 0,
  maxDuration: 0,
  readingSpeed: 0,
  durationScale: 1,
  actionDuration: 'none',
  timerStart: 'visible',
  bypassPriority: Infinity,
  maxQueued: Infinity,
  maxMessageLength: 0,
  normalizeText: true,
  debugTiming: false,
  contentMode: 'text',
  allowedUrlSchemes: DEFAULT_SCHEMES,
  reducedMotion: 'never',
  reducedMotionDurationMultiplier: 1,
};

// Bidi embeddings/overrides/isolates, zero-width and other invisible format characters.
export const INVISIBLE =
  /[\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF\u00AD]/g;

/** Strips invisible and bidirectional control characters, then trims to a length. */
export function cleanToastText(
  text: WarToastContent,
  config: Pick<WarToasterConfig, 'maxMessageLength' | 'normalizeText'>,
): WarToastContent {
  if (typeof text !== 'string') return text;
  let result = config.normalizeText ? text.replace(INVISIBLE, '') : text;
  const max = config.maxMessageLength;
  if (max > 0 && result.length > max) {
    // Cut on a code point so an emoji is never split in half.
    result = `${[...result].slice(0, Math.max(0, max - 1)).join('')}…`;
  }
  return result;
}

/** Maps a close reason to one of the documented history reasons. */
export function historyReason(reason: WarToastDismissReason): string {
  if (['click', 'escape'].includes(reason)) return 'user';
  if (
    [
      'timeout',
      'user',
      'action',
      'swipe',
      'synced',
      'native-fallback',
    ].includes(reason)
  )
    return reason;
  return 'programmatic';
}

export const memoryRestore = new Map<string, string>();

export const systemClock: WarToastClock = {
  now: () => Date.now(),
  setTimeout: (run, ms) => setTimeout(run, ms),
  clearTimeout: (handle) => clearTimeout(handle),
};

export const instances = new Map<string, ToasterStore>();
let sequence = 0;
/** Returns the next monotonic toast sequence number. */
export function getNextToastSequence(): number { sequence += 1; return sequence; }
/** Resets the toast sequence counter to zero. */
export function resetToastSequence(): void { sequence = 0; }

/** Executes groupsOf. */
export function groupsOf(group: WarToastOptions['group']): readonly string[] {
  if (group === undefined) return [];
  return Object.freeze(typeof group === 'string' ? [group] : [...group]);
}

