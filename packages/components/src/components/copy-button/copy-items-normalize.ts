import { enumOr } from '../../base/variants.js';
import type { ParsedShortcut, WarCopyItem } from './copy-fallback-modes.js';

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
export function getNormalizeCopyItems(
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


function getStorageKey(persistKey: string): string | null {
  const trimmed = persistKey.trim();
  return trimmed ? `${PERSIST_PREFIX}${trimmed}` : null;
}


/** Loads and validates persisted settings safely (returns null on private mode or bad schema). */
export function loadPersistedSettings(
  persistKey: string,
  win: (Window & typeof globalThis) | null | undefined,
  explicit?: Storage | null,
): WarCopyPersistedSettings | null {
  const key = getStorageKey(persistKey);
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
export function getSavePersistedSettings(
  persistKey: string,
  settings: Omit<WarCopyPersistedSettings, 'v'>,
  win: (Window & typeof globalThis) | null | undefined,
  explicit?: Storage | null,
): boolean {
  const key = getStorageKey(persistKey);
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
export function getClearPersistedSettings(
  persistKey: string,
  win: (Window & typeof globalThis) | null | undefined,
  explicit?: Storage | null,
): boolean {
  const key = getStorageKey(persistKey);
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
