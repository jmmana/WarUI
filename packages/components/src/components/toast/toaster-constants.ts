import type { ToasterHost } from './toaster-host.js';
import { repeat } from 'lit/directives/repeat.js';
import type { WarToastType } from './toast-store.js';

export const ACCENTS: Record<string, string> = {
  a: 'á',
  e: 'é',
  i: 'í',
  o: 'ó',
  u: 'ú',
  c: 'ç',
  n: 'ñ',
  y: 'ý',
  A: 'Á',
  E: 'É',
  I: 'Í',
  O: 'Ó',
  U: 'Ú',
  C: 'Ç',
  N: 'Ñ',
  Y: 'Ý',
};

/** Accents letters, keeps `{placeholders}` intact and adds about 30% length. */
export function pseudoLocalize(text: string): string {
  const body = text.replace(/\{[\w-]+\}|[A-Za-z]/g, (m) =>
    m.length > 1 ? m : (ACCENTS[m] ?? m),
  );
  return `[${body}${'~'.repeat(Math.ceil(text.length * 0.3))}]`;
}

export const icons: Record<WarToastType, string> = {
  neutral: '',
  info: 'ℹ',
  success: '✓',
  warning: '⚠',
  error: '✕',
  loading: '◌',
};

/**
 * Applies declarations through the CSSOM. A `style` attribute written from
 * markup is blocked by a strict Content-Security-Policy; this is not.
 */
export function setStyles(element: HTMLElement, declarations: string): void {
  if (element.style.cssText !== declarations)
    element.style.cssText = declarations;
}

/** Shared set of connected WarToaster instances. */
export const toasterRegions = new Set<ToasterHost>();
