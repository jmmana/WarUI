import { createToaster, type WarToastType } from './toast-store.js';

export type WarToastFlashSource = 'script' | 'cookie' | 'header';

/** Wire format of a server-originated toast. */
export interface WarFlashToast {
  message: string;
  type?: WarToastType;
  duration?: number;
  id?: string;
}

const TYPES: readonly string[] = [
  'neutral',
  'info',
  'success',
  'warning',
  'error',
  'loading',
];
const LIMITS = { toasts: 10, message: 500 };
export const FLASH_COOKIE = 'war_flash';

export function serializeToasts(toasts: readonly WarFlashToast[]): string {
  return JSON.stringify({ v: 1, toasts: toasts.slice(0, LIMITS.toasts) });
}

/** Parses and validates; unknown shapes, types and oversize values are dropped. */
export function parseFlash(text: string): WarFlashToast[] {
  try {
    const data = JSON.parse(text) as { v?: number; toasts?: unknown };
    if (data.v !== 1 || !Array.isArray(data.toasts)) return [];
    const result: WarFlashToast[] = [];
    for (const item of data.toasts.slice(0, LIMITS.toasts) as Array<
      Record<string, unknown>
    >) {
      if (typeof item?.['message'] !== 'string') continue;
      const entry: WarFlashToast = {
        message: item['message'].slice(0, LIMITS.message),
      };
      if (typeof item['type'] === 'string' && TYPES.includes(item['type']))
        entry.type = item['type'] as WarToastType;
      if (
        typeof item['duration'] === 'number' &&
        Number.isFinite(item['duration'])
      )
        entry.duration = item['duration'];
      if (typeof item['id'] === 'string') entry.id = item['id'].slice(0, 80);
      result.push(entry);
    }
    return result;
  } catch {
    return [];
  }
}

export interface WarToastFlashOptions {
  source?: WarToastFlashSource;
  toasterId?: string;
  doc?: Document;
  /** Response header value when `source` is `header`. */
  header?: string;
}

/**
 * Reads flash toasts once (`consume`): the script tag is removed and the
 * cookie expired, so a reload does not show them again.
 */
export function consumeFlash(
  options: WarToastFlashOptions = {},
): WarFlashToast[] {
  const doc =
    options.doc ?? (typeof document === 'undefined' ? undefined : document);
  const source = options.source ?? 'script';
  if (source === 'header') return parseFlash(options.header ?? '');
  if (!doc) return [];
  if (source === 'script') {
    const node = doc.querySelector(
      'script[type="application/json"][data-war-flash]',
    );
    const toasts = parseFlash(node?.textContent ?? '');
    node?.remove();
    return toasts;
  }
  const match = doc.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${FLASH_COOKIE}=`));
  if (!match) return [];
  doc.cookie = `${FLASH_COOKIE}=; Max-Age=0; Path=/`;
  return parseFlash(decodeURIComponent(match.slice(FLASH_COOKIE.length + 1)));
}

/** Consumes the flash source and shows each toast; returns how many were shown. */
export function hydrateToasts(options: WarToastFlashOptions = {}): number {
  const store = createToaster({ id: options.toasterId ?? 'default' });
  const toasts = consumeFlash(options);
  for (const item of toasts)
    store.show(item.message, {
      type: item.type,
      duration: item.duration,
      id: item.id === undefined ? undefined : `flash-${item.id}`,
    });
  return toasts.length;
}
