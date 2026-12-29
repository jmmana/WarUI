/** Palette colours and per-event overrides (F09, F14). */
import type { EventApi } from '../events.js';

const SLOTS = 10;
const getTokenValue = (name: string): string => `var(--war-cal-${name},var(--_war-cal-${name}))`;

/** Palette slot of an event: 1 to 10, 0 (neutral) for an unknown key, `null` without a key. */
export function getPaletteSlot(event: EventApi, paletteMap: Readonly<Record<string, number>>): number | null {
  const key: unknown = event.extendedProps['colorKey'];
  if (typeof key !== 'string' && typeof key !== 'number') return null;
  const slot = Object.hasOwn(paletteMap, key) ? paletteMap[key]! : Number(key);
  return Number.isInteger(slot) && slot >= 1 && slot <= SLOTS ? slot : 0;
}

function parseRgb(value: string): number[] | null {
  const hex = /^#([\da-f]{3}|[\da-f]{6})$/i.exec(value.trim())?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((digit) => digit + digit).join('') : hex;
    return [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16));
  }
  const rgb = /^rgba?\((\d+)[, ]+(\d+)[, ]+(\d+)/.exec(value.trim());
  return rgb ? rgb.slice(1, 4).map(Number) : null;
}

/** Black or white, whichever reads better on `background`; `null` when it cannot be parsed. */
export function computeTextColor(background: string): string | null {
  const rgb = parseRgb(background);
  if (!rgb) return null;
  const [r, g, b] = rgb.map((channel) => (channel / 255 <= 0.04045 ? channel / 255 / 12.92 : ((channel / 255 + 0.055) / 1.055) ** 2.4)) as [number, number, number];
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.05 ? '#ffffff' : '#000000';
}

/** The event's own `color`, `textColor` and `borderColor` always win over its slot. */
export function applyEventLook(el: HTMLElement, event: EventApi, paletteMap: Readonly<Record<string, number>>): void {
  const slot = getPaletteSlot(event, paletteMap);
  const background = event.backgroundColor ?? event.color;
  if (slot !== null) {
    el.dataset.warSlot = String(slot);
    el.dataset.category = String(event.extendedProps['colorKey']);
    const label = el.getAttribute('aria-label') ?? '';
    if (!el.dataset.private && !label.endsWith(`, ${el.dataset.category}`)) el.setAttribute('aria-label', `${label}, ${el.dataset.category}`);
    if (!background) {
      el.style.setProperty('background', getTokenValue(`palette-${slot}-bg`));
      el.style.setProperty('color', event.textColor ?? getAutoText(el, slot));
    }
    if (!event.borderColor && !event.color) el.style.setProperty('border-color', getTokenValue(`palette-${slot}-border`));
  }
  if (background && !event.textColor) {
    const text = computeTextColor(background);
    if (text) el.style.setProperty('color', text);
  }
  const status = el.dataset.status;
  const label = el.getAttribute('aria-label') ?? '';
  if (status && !label.toLowerCase().includes(status)) el.setAttribute('aria-label', `${label}, ${status}`);
}

/** A consumer that overrides only the background of a slot gets a legible text colour. */
function getAutoText(el: HTMLElement, slot: number): string {
  const style = el.ownerDocument.defaultView?.getComputedStyle(el);
  const background = style?.getPropertyValue(`--war-cal-palette-${slot}-bg`).trim();
  const text = style?.getPropertyValue(`--war-cal-palette-${slot}-fg`).trim();
  return (!text && background ? computeTextColor(background) : null) ?? getTokenValue(`palette-${slot}-fg`);
}
