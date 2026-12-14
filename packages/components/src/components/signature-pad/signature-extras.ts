/**
 * Stylus mapping, assisted signing, hand-off to another device, server markup
 * and test helpers of the signature pad. Pure code: nothing here touches the
 * page, so the markup builder also runs on a server.
 */
import {
  parseStrokes,
  strokeMarkup,
  type WarSignaturePadInk,
} from './signature-model.js';

/** What a stylus button or a double tap does. */
export type WarSignaturePadStylusAction =
  'erase' | 'undo' | 'redo' | 'clear' | 'none';

export interface WarSignaturePadStylusButtons {
  /** The side (barrel) button; button 2. */
  barrel: WarSignaturePadStylusAction;
  /** The eraser end of the pen; button 5. */
  eraser: WarSignaturePadStylusAction;
  /** Two quick taps of the pen in nearly the same place. */
  double: WarSignaturePadStylusAction;
}

export const defaultStylusButtons: WarSignaturePadStylusButtons = {
  barrel: 'erase',
  eraser: 'erase',
  double: 'none',
};

/** Which mapped slot a pointer button belongs to, if any. */
export function stylusSlot(button: number): 'barrel' | 'eraser' | null {
  return button === 2 ? 'barrel' : button === 5 ? 'eraser' : null;
}

/** Two taps count as a double tap when close in time and place. */
export function isDoubleTap(
  last: { x: number; y: number; at: number } | null,
  now: { x: number; y: number; at: number },
  windowMs = 350,
  distance = 24,
): boolean {
  return (
    last !== null &&
    now.at - last.at <= windowMs &&
    Math.hypot(now.x - last.x, now.y - last.y) <= distance
  );
}

export type WarSignaturePadHandoffState =
  'idle' | 'waiting' | 'done' | 'timeout' | 'cancelled' | 'error';

export interface WarSignaturePadHandoffContext {
  /** Identifies this hand-off for the host's own server. */
  id: string;
  /** Aborted on cancel and on timeout. */
  signal: AbortSignal;
  /** Shows the link or code the user opens on the other device. */
  offer(code: string): void;
}

/**
 * Creates the link or code, waits for the other device and resolves with the
 * signature as stroke JSON. The library builds no server.
 */
export type WarSignaturePadHandoff = (
  context: WarSignaturePadHandoffContext,
) => Promise<string>;

export interface WarSignaturePadAssistedNote {
  method: 'typed' | 'voice';
  name: string;
  at: string;
  statement: string;
}

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export interface WarSignaturePadStaticOptions {
  /** Stroke JSON or an image data URL. */
  value: string;
  padWidth?: number;
  padHeight?: number;
  label?: string;
  ink?: WarSignaturePadInk;
}

const staticInk: WarSignaturePadInk = {
  smoothing: 0.8,
  velocity: false,
  pressure: true,
  minWidth: 1,
  maxWidth: 5,
};

/**
 * Markup for a server: the pad element with a readable picture of the saved
 * signature inside it. It works without scripts; when the element upgrades,
 * it removes the picture and draws the same ink in the same space.
 */
export function signaturePadStaticMarkup(
  options: WarSignaturePadStaticOptions,
): string {
  const width = options.padWidth ?? 600;
  const height = options.padHeight ?? 200;
  const label = options.label ?? 'Signature';
  let picture: string;
  if (options.value.startsWith('data:image/'))
    picture = `<img slot="static" src="${escapeHtml(options.value)}" alt="${escapeHtml(label)}" width="${width}" height="${height}">`;
  else {
    let ink = '';
    try {
      ink = parseStrokes(options.value || '[]')
        .map((s) => strokeMarkup(s, options.ink ?? staticInk))
        .join('');
    } catch {
      ink = '';
    }
    picture = `<svg slot="static" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeHtml(label)}" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" style="max-inline-size:100%;block-size:auto">${ink}</svg>`;
  }
  return `<war-signature-pad label="${escapeHtml(label)}" pad-width="${width}" pad-height="${height}" value="${escapeHtml(options.value)}" style="display:block">${picture}</war-signature-pad>`;
}

/** Attribute sets that cover the visual states, for screenshot tests. */
export const signaturePadReferenceStates: readonly Record<string, string>[] = [
  {},
  { 'signature-line': '' },
  { ruling: 'ruled' },
  { disabled: '' },
  { readonly: '', signer: 'Ada Lovelace', 'signed-at': '2026-01-15' },
  { required: '', 'min-strokes': '2' },
  { mode: 'type', 'typed-name': 'Ada Lovelace' },
  { 'low-vision': '' },
  { loading: '' },
];
