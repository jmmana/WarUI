import './war-color-picker-overlay.js';
import { type OverlayHost, features } from './features.js';

/**
 * Opt-in popover behaviour (area 11): dismissal rules, layer stack, collision
 * resolution with fallbacks, cross-axis shift, arrow, throttled repositioning
 * and detach handling. It wraps the base overlay feature without replacing it.
 */
export type H = OverlayHost;

type Rec = Record<string, unknown>;

export interface Veto {
  event: Event;
  preventDefault(): void;
  defaultPrevented: boolean;
}

export const rec = (h: object) => h as Rec;

export const num = (v: unknown, d: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? v : d;

export const ov = features.overlay!;

export const base = { ...ov };

export let layers: H[] = [];

export const origin = new WeakMap<object, 'inside' | 'outside'>();

export const handled = new WeakSet<Event>();

export const lastPlacement = new WeakMap<object, string>();

export const override = new WeakMap<object, { x: number; y: number; width: number }>();

export const wired = new WeakSet<object>();

export const warned = new WeakSet<object>();

export const pending = new WeakSet<object>();


export const open = () => {
  layers = layers.filter((l) => l.isConnected && l.isOpen);
  return layers;
};
