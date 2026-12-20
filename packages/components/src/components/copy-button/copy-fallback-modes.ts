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
export function getMaskValue(text: string, mask: WarCopyMask): string {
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
export function getDetectSecureContext(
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
export async function getQueryClipboardPermission(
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


export const MODIFIER_NAMES = new Set([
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
