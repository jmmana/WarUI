/**
 * Security, shortcut, masking, list-keying and persistence helpers for WarCopyButton.
 */
import { enumOr } from '../../base/variants.js';

export const FALLBACK_MODES = ['auto', 'selection', 'none'] as const;
export type WarCopyFallback = (typeof FALLBACK_MODES)[number];

export type WarCopyPermissionState =
  'granted' | 'prompt' | 'denied' | 'unknown';

export interface WarCopySupportStatus {
  /** True when at least one copy path (Clipboard API or enabled fallback) is available. */
  supported: boolean;
  /** True when running in a secure context (HTTPS / localhost) or using an injected clipboard. */
  secureContext: boolean;
  /** True when the async Clipboard API is usable. */
  clipboardApi: boolean;
  /** True when the selection-based fallback is enabled and available. */
  fallback: boolean;
  /** Queried `clipboard-write` permission state when available. */
  permission: WarCopyPermissionState;
  /** True when running inside an iframe. */
  iframe: boolean;
  /** Short diagnostic reason when modern clipboard or all paths are unavailable. */
  reason?: 'insecure-context' | 'permission-denied' | 'unsupported';
}

export type WarCopyMask = boolean | string | ((value: string) => string);

export interface WarCopyItem {
  /** Stable unique identifier for efficient keyed rendering. */
  id?: string;
  /** Visible row label (e.g. "Publishable key"). */
  label: string;
  /** Real value copied when this row's button is activated. */
  value: string;
  /** Optional format override for this row. */
  format?: 'text' | 'html' | 'tsv' | 'csv' | 'image';
  /** Mask this row's visible value and event payload while copying the real value. */
  mask?: WarCopyMask;
  /** Treat this row's value as a secret. */
  sensitive?: boolean;
  /** Disable copying for this row. */
  disabled?: boolean;
  /** Optional small hint displayed on this row's button. */
  hint?: string;
  /** Optional accessible label for this row's copy button. */
  copyLabel?: string;
}

const DEFAULT_MASK = '•'.repeat(8);
const MAX_MASK_OUTPUT = 64;

/**
 * Formats a masked representation of `text` for previews, UI displays and logs.
 * Always hides secret length by default, returns `''` for empty strings, and
 * bounds output length for very long values or custom mask functions.
 */
export function maskValue(text: string, mask: WarCopyMask): string {
  if (!mask) return text;
  if (!text || !text.trim()) return '';
  if (typeof mask === 'function') {
    try {
      const result = mask(text);
      if (typeof result === 'string' && result.length > 0) {
        const chars = Array.from(result);
        return chars.length > MAX_MASK_OUTPUT
          ? `${chars.slice(0, MAX_MASK_OUTPUT).join('')}…`
          : result;
      }
    } catch {
      // fall through to default constant-length mask
    }
    return DEFAULT_MASK;
  }
  if (typeof mask === 'string') {
    const trimmed = mask.trim();
    if (!trimmed) return DEFAULT_MASK;
    const chars = Array.from(trimmed);
    if (chars.length === 1) return chars[0]!.repeat(8);
    return chars.length > MAX_MASK_OUTPUT
      ? chars.slice(0, MAX_MASK_OUTPUT).join('')
      : trimmed;
  }
  return DEFAULT_MASK;
}

/** Detects whether the window is in a secure context (defaults true when unavailable). */
export function detectSecureContext(
  win: (Window & typeof globalThis) | null | undefined,
): boolean {
  if (!win) return true;
  if (typeof win.isSecureContext === 'boolean') return win.isSecureContext;
  return true;
}

/** Detects whether the window is embedded inside an iframe safely (never throws cross-origin). */
export function isInIframe(
  win: (Window & typeof globalThis) | null | undefined,
): boolean {
  if (!win) return false;
  try {
    return win.self !== win.top;
  } catch {
    return true;
  }
}

/** Queries the `clipboard-write` permission safely; returns `'unknown'` where unsupported. */
export async function queryClipboardPermission(
  win: (Window & typeof globalThis) | null | undefined,
): Promise<{ state: WarCopyPermissionState; status?: PermissionStatus }> {
  const perms = win?.navigator?.permissions;
  if (!perms || typeof perms.query !== 'function') return { state: 'unknown' };
  try {
    const status = await perms.query({
      name: 'clipboard-write' as PermissionName,
    });
    const state =
      status.state === 'granted' ||
      status.state === 'prompt' ||
      status.state === 'denied'
        ? status.state
        : 'unknown';
    return { state, status };
  } catch {
    return { state: 'unknown' };
  }
}

// ---- Keyboard shortcut parsing and matching -----------------------------

export interface ParsedShortcut {
  mod: boolean;
  ctrl: boolean;
  meta: boolean;
  alt: boolean;
  shift: boolean;
  /** Lowercase normalized key (e.g. 'c', 'enter', 'f2') or code name. */
  key: string;
  /** Optional physical KeyboardEvent.code (e.g. 'KeyC', 'Digit1'). */
  code?: string;
}

const MODIFIER_NAMES = new Set([
  'mod',
  'ctrl',
  'control',
  'meta',
  'cmd',
  'command',
  'alt',
  'option',
  'shift',
]);

const KEY_ALIASES: Readonly<Record<string, string>> = {
  esc: 'escape',
  space: ' ',
  spacebar: ' ',
  return: 'enter',
  plus: '+',
};

/** Parses a shortcut string such as `'Mod+Shift+C'` or `'Alt+KeyC'`. Returns null if invalid. */
export function parseShortcut(spec: string): ParsedShortcut | null {
  if (typeof spec !== 'string') return null;
  const trimmed = spec.trim();
  if (!trimmed) return null;
  const parts = trimmed
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;
  let mod = false;
  let ctrl = false;
  let meta = false;
  let alt = false;
  let shift = false;
  let keyPart: string | undefined;

  for (const raw of parts) {
    const lower = raw.toLowerCase();
    if (lower === 'mod') mod = true;
    else if (lower === 'ctrl' || lower === 'control') ctrl = true;
    else if (lower === 'meta' || lower === 'cmd' || lower === 'command')
      meta = true;
    else if (lower === 'alt' || lower === 'option') alt = true;
    else if (lower === 'shift') shift = true;
    else if (keyPart !== undefined)
      return null; // more than one non-modifier key
    else keyPart = raw;
  }

  if (!keyPart) return null;
  const lowerKey = keyPart.toLowerCase();
  if (MODIFIER_NAMES.has(lowerKey)) return null;

  // Support explicit physical codes like `KeyC` or `Digit1`
  if (/^Key[A-Z]$/i.test(keyPart)) {
    const letter = keyPart.slice(3).toLowerCase();
    return {
      mod,
      ctrl,
      meta,
      alt,
      shift,
      key: letter,
      code: `Key${letter.toUpperCase()}`,
    };
  }
  if (/^Digit[0-9]$/i.test(keyPart)) {
    const digit = keyPart.slice(5);
    return { mod, ctrl, meta, alt, shift, key: digit, code: `Digit${digit}` };
  }

  const normalized = KEY_ALIASES[lowerKey] ?? lowerKey;
  const code = /^[a-z]$/.test(normalized)
    ? `Key${normalized.toUpperCase()}`
    : /^[0-9]$/.test(normalized)
      ? `Digit${normalized}`
      : undefined;

  return { mod, ctrl, meta, alt, shift, key: normalized, code };
}

/** Formats a parsed shortcut for the `aria-keyshortcuts` attribute. */
export function formatAriaShortcut(
  parsed: ParsedShortcut,
  isMac = false,
): string {
  const parts: string[] = [];
  if (parsed.ctrl || (parsed.mod && !isMac)) parts.push('Control');
  if (parsed.meta || (parsed.mod && isMac)) parts.push('Meta');
  if (parsed.alt) parts.push('Alt');
  if (parsed.shift) parts.push('Shift');
  const displayKey =
    parsed.key === ' '
      ? 'Space'
      : parsed.key.length === 1
        ? parsed.key.toUpperCase()
        : parsed.key[0]!.toUpperCase() + parsed.key.slice(1);
  parts.push(displayKey);
  return parts.join('+');
}

const NON_TEXT_INPUT_TYPES = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]);

const TYPING_ROLES = new Set([
  'textbox',
  'searchbox',
  'combobox',
  'spinbutton',
]);

/** True when a keyboard event originated inside a text-entry control (Shadow DOM safe). */
export function isTypingTarget(event: Event): boolean {
  const path =
    typeof event.composedPath === 'function'
      ? event.composedPath()
      : event.target
        ? [event.target]
        : [];
  for (const node of path) {
    if (!(node instanceof Element)) continue;
    const tag = node.localName.toLowerCase();
    if (tag === 'textarea' || tag === 'select') return true;
    if (tag === 'input') {
      const type = (
        (node as HTMLInputElement).type ||
        node.getAttribute('type') ||
        'text'
      ).toLowerCase();
      if (!NON_TEXT_INPUT_TYPES.has(type)) return true;
    }
    const editable = node.getAttribute('contenteditable');
    if (
      editable === '' ||
      editable === 'true' ||
      editable === 'plaintext-only' ||
      (node as HTMLElement).isContentEditable
    ) {
      return true;
    }
    const role = (node.getAttribute('role') ?? '').toLowerCase();
    if (TYPING_ROLES.has(role)) return true;
  }
  return false;
}

/**
 * Matches a KeyboardEvent against a ParsedShortcut.
 * Ignores IME composition, handles international layouts / macOS Option via `event.code`.
 */
export function matchesShortcut(
  event: KeyboardEvent,
  parsed: ParsedShortcut,
  isMac = false,
): boolean {
  // Ignore IME composition events
  if (
    event.isComposing ||
    event.key === 'Process' ||
    event.keyCode === 229 ||
    event.repeat
  ) {
    return false;
  }
  const wantCtrl = parsed.ctrl || (parsed.mod && !isMac);
  const wantMeta = parsed.meta || (parsed.mod && isMac);
  if (
    event.ctrlKey !== wantCtrl ||
    event.metaKey !== wantMeta ||
    event.altKey !== parsed.alt ||
    event.shiftKey !== parsed.shift
  ) {
    return false;
  }
  const eventKey = (event.key ?? '').toLowerCase();
  if (eventKey === parsed.key) return true;
  // Physical key fallback for international layouts / macOS Option symbols
  if (parsed.code && event.code === parsed.code) return true;
  return false;
}

/** True if the shortcut would conflict with native Copy (Mod/Ctrl/Meta + C without Alt/Shift). */
export function isNativeCopyConflict(
  parsed: ParsedShortcut,
  doc: Document,
): boolean {
  if (parsed.key !== 'c' || parsed.alt || parsed.shift) return false;
  if (!(parsed.mod || parsed.ctrl || parsed.meta)) return false;
  const sel = doc.getSelection();
  return Boolean(sel && !sel.isCollapsed && sel.toString().length > 0);
}

// ---- Data-driven item list helpers --------------------------------------

export interface NormalizedCopyItem {
  key: string;
  index: number;
  item: WarCopyItem;
}

/** Normalizes and deduplicates item keys so Lit's `repeat()` never sees duplicate keys. */
export function normalizeCopyItems(
  items: readonly WarCopyItem[],
): NormalizedCopyItem[] {
  const seen = new Map<string, number>();
  const out: NormalizedCopyItem[] = [];
  for (let i = 0; i < items.length; i++) {
    const raw = items[i];
    if (!raw || typeof raw !== 'object') continue;
    const base =
      typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : `idx-${i}`;
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const key = count === 0 ? base : `${base}#${count}`;
    out.push({ key, index: i, item: raw });
  }
  return out;
}

// ---- Persistence of settings --------------------------------------------

export const PERSIST_SCHEMA_VERSION = 1;
const PERSIST_PREFIX = 'warui:copy-button:';
const PERSIST_FORMATS = ['text', 'html', 'tsv', 'csv', 'image'] as const;

export interface WarCopyPersistedSettings {
  v: 1;
  format?: 'text' | 'html' | 'tsv' | 'csv' | 'image';
  delimiter?: string;
  trim?: boolean;
  keepHash?: boolean;
}

function resolveStorage(
  win: (Window & typeof globalThis) | null | undefined,
  explicit: Storage | null | undefined,
): Storage | null {
  if (explicit === null) return null;
  if (explicit !== undefined) return explicit;
  try {
    return win?.localStorage ?? null;
  } catch {
    return null;
  }
}

function storageKey(persistKey: string): string | null {
  const trimmed = persistKey.trim();
  return trimmed ? `${PERSIST_PREFIX}${trimmed}` : null;
}

/** Loads and validates persisted settings safely (returns null on private mode or bad schema). */
export function loadPersistedSettings(
  persistKey: string,
  win: (Window & typeof globalThis) | null | undefined,
  explicit?: Storage | null,
): WarCopyPersistedSettings | null {
  const key = storageKey(persistKey);
  if (!key) return null;
  const store = resolveStorage(win, explicit);
  if (!store) return null;
  try {
    const raw = store.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))
      return null;
    const record = parsed as Record<string, unknown>;
    if (record.v !== PERSIST_SCHEMA_VERSION) return null;
    const out: WarCopyPersistedSettings = { v: PERSIST_SCHEMA_VERSION };
    if (typeof record.format === 'string') {
      const valid = enumOr(
        record.format as (typeof PERSIST_FORMATS)[number],
        PERSIST_FORMATS,
        undefined,
      );
      if (valid) out.format = valid;
    }
    if (typeof record.delimiter === 'string' && record.delimiter.length <= 8)
      out.delimiter = record.delimiter;
    if (typeof record.trim === 'boolean') out.trim = record.trim;
    if (typeof record.keepHash === 'boolean') out.keepHash = record.keepHash;
    return out;
  } catch {
    return null;
  }
}

/** Saves persisted settings safely (never throws in private mode or quota errors). */
export function savePersistedSettings(
  persistKey: string,
  settings: Omit<WarCopyPersistedSettings, 'v'>,
  win: (Window & typeof globalThis) | null | undefined,
  explicit?: Storage | null,
): boolean {
  const key = storageKey(persistKey);
  if (!key) return false;
  const store = resolveStorage(win, explicit);
  if (!store) return false;
  try {
    const payload: WarCopyPersistedSettings = {
      v: PERSIST_SCHEMA_VERSION,
      ...settings,
    };
    store.setItem(key, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/** Removes persisted settings safely. */
export function clearPersistedSettings(
  persistKey: string,
  win: (Window & typeof globalThis) | null | undefined,
  explicit?: Storage | null,
): boolean {
  const key = storageKey(persistKey);
  if (!key) return false;
  const store = resolveStorage(win, explicit);
  if (!store) return false;
  try {
    store.removeItem(key);
    return true;
  } catch {
    return false;
  }
}
