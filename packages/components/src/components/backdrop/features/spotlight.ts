/**
 * Backdrop spotlight target tracking and SVG cutout clip-path.
 * Roadmap IDs: BKDP-A02-F08, BKDP-A02-F09.
 */
import { devWarn } from '../../../base/dev-warn.js';
import { enumOr } from '../../../base/variants.js';
import {
  WAR_BACKDROP_SHAPES,
  spotlightPath,
  toNumber,
} from '../backdrop-values.js';
import type { WarBackdrop } from '../war-backdrop.js';
import type { BackdropInternals } from './internals.js';

const internal = (host: WarBackdrop) => host as unknown as BackdropInternals;

const SCROLL = { capture: true, passive: true } as const;

interface SpotlightState {
  untrack?: () => void;
  observer?: ResizeObserver;
  measureFrame?: number;
}

const states = new WeakMap<WarBackdrop, SpotlightState>();

function stateOf(host: WarBackdrop): SpotlightState {
  let state = states.get(host);
  if (!state) states.set(host, (state = {}));
  return state;
}

function targetOf(host: WarBackdrop): HTMLElement | undefined {
  const value = host.spotlight;
  if (value instanceof HTMLElement) return value;
  if (typeof value !== 'string' || !value.trim()) return undefined;
  try {
    const root = host.getRootNode() as Document | ShadowRoot;
    return root.querySelector<HTMLElement>(value) ?? undefined;
  } catch {
    devWarn('war-backdrop', `invalid spotlight selector "${value}".`);
    return undefined;
  }
}

export function measure(host: WarBackdrop): void {
  const self = internal(host);
  const target = targetOf(host);
  const base = host.renderRoot.querySelector<HTMLElement>('[part="base"]');
  if (!target || !base || !host.visible) {
    if (self.hole) self.hole = undefined;
    return;
  }
  if (!target.isConnected) {
    self.hole = undefined;
    return;
  }
  const t = target.getBoundingClientRect();
  const b = base.getBoundingClientRect();
  const pad = Math.max(toNumber(host.spotlightPadding) ?? 8, 0);
  const hole = {
    x: t.left - b.left - pad,
    y: t.top - b.top - pad,
    width: t.width + pad * 2,
    height: t.height + pad * 2,
  };
  const old = self.hole;
  if (
    !old ||
    old.x !== hole.x ||
    old.y !== hole.y ||
    old.width !== hole.width ||
    old.height !== hole.height
  )
    self.hole = hole;
}

export function stopTracking(host: WarBackdrop): void {
  const self = internal(host);
  const state = states.get(host);
  if (state) {
    state.untrack?.();
    state.untrack = undefined;
    state.observer?.disconnect();
    state.observer = undefined;
    const view = host.ownerDocument.defaultView;
    if (state.measureFrame !== undefined)
      view?.cancelAnimationFrame?.(state.measureFrame);
    state.measureFrame = undefined;
  }
  if (self.hole) self.hole = undefined;
}

export function startTracking(host: WarBackdrop): void {
  stopTracking(host);
  const state = stateOf(host);
  const view = host.ownerDocument.defaultView;
  const schedule = () => {
    if (state.measureFrame !== undefined) return;
    const raf = view?.requestAnimationFrame?.bind(view);
    if (!raf) return measure(host);
    state.measureFrame = raf(() => {
      state.measureFrame = undefined;
      measure(host);
    });
  };
  view?.addEventListener('resize', schedule);
  view?.addEventListener('scroll', schedule, SCROLL);
  const target = targetOf(host);
  if (typeof ResizeObserver !== 'undefined') {
    state.observer = new ResizeObserver(schedule);
    if (target) state.observer.observe(target);
    state.observer.observe(host);
  }
  state.untrack = () => {
    view?.removeEventListener('resize', schedule);
    view?.removeEventListener('scroll', schedule, SCROLL);
  };
  measure(host);
}

export function clipPath(host: WarBackdrop): string | undefined {
  const self = internal(host);
  if (!self.hole || !host.spotlight) return undefined;
  return spotlightPath(
    self.hole,
    enumOr(host.spotlightShape, WAR_BACKDROP_SHAPES, 'rounded'),
    Math.max(toNumber(host.spotlightRadius) ?? 8, 0),
  );
}
