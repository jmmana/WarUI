import type { SwatchesHost } from './features.js';
import { apply, endGesture, cfg, setAngle, S } from './gradient-state.js';
import { html, nothing } from 'lit';
import { hex } from './war-color-picker-gradient-internals.js';

/* ---------- dials ---------- */
/** Starts a dial drag that sets the angle from the pointer. */
function startDialDrag(
  host: SwatchesHost,
  e: PointerEvent,
  set: (deg: number, shift?: boolean) => void,
): void {
  if (host.disabled || host.readonly) return;
  const el = e.currentTarget as HTMLElement;
  el.setPointerCapture?.(e.pointerId);
  const apply = (ev: PointerEvent) => {
    const r = el.getBoundingClientRect();
    const dx = ev.clientX - (r.left + r.width / 2),
      dy = ev.clientY - (r.top + r.height / 2);
    set(((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360, ev.shiftKey);
  };
  apply(e);
  const doc = host.ownerDocument;
  const up = () => {
    doc.removeEventListener('pointermove', apply);
    doc.removeEventListener('pointerup', up);
    endGesture(host);
  };
  doc.addEventListener('pointermove', apply);
  doc.addEventListener('pointerup', up);
}


/** Maps a key press on the dial to an angle delta, or 0. */
function readDialKey(e: KeyboardEvent): number {
  return e.key === 'ArrowRight' || e.key === 'ArrowUp'
      ? 1
      : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
        ? -1
        : e.key === 'PageUp'
          ? 15
          : e.key === 'PageDown'
            ? -15
            : 0;
}


export function dial(
  host: SwatchesHost,
  label: string,
  value: number,
  kind: 'angle' | 'from',
) {
  const set = (deg: number, shift = false) => {
    const snap = shift ? 15 : cfg(host, 'angleSnap', 0);
    setAngle(host, snap > 0 ? Math.round(deg / snap) * snap : deg);
  };
  const onDown = (e: PointerEvent) => startDialDrag(host, e, set);
  const onKey = (e: KeyboardEvent) => {
    const d = readDialKey(e);
    if (!d) return;
    e.preventDefault();
    setAngle(host, value + d);
    endGesture(host);
  };
  return html`<div class="gangle" data-angle=${kind}>
    <div
      class="gdial"
      role="slider"
      tabindex="0"
      aria-label=${label}
      aria-valuemin="0"
      aria-valuemax="359"
      aria-valuenow=${Math.round(value)}
      aria-valuetext=${`${Math.round(value)} degrees`}
      data-rot=${value}
      @pointerdown=${onDown}
      @keydown=${onKey}
    ></div>
    <input
      type="number"
      class="gnum"
      aria-label=${label}
      data-angle-input
      .value=${String(Math.round(value * 100) / 100)}
      @change=${(e: Event) => {
        setAngle(host, Number((e.target as HTMLInputElement).value));
        endGesture(host);
      }}
    />
  </div>`;
}

export const selectEl = (
  host: SwatchesHost,
  label: string,
  value: string,
  options: string[],
  onPick: (v: string) => void,
  name: string,
) =>
  html`<label class="gfield"
    >${label}
    <select
      data-field=${name}
      .value=${value}
      @change=${(e: Event) => onPick((e.target as HTMLSelectElement).value)}
    >
      ${options.map((o) => html`<option value=${o} ?selected=${o === value}>${o || 'none'}</option>`)}
    </select></label
  >`;

export const numberField = (
  label: string,
  value: number,
  name: string,
  onPick: (v: string) => void,
  extra: { min?: number; max?: number; step?: number } = {},
) =>
  html`<label class="gfield"
    >${label}
    <input
      type="number"
      class="gnum"
      data-field=${name}
      min=${extra.min ?? nothing}
      max=${extra.max ?? nothing}
      step=${extra.step ?? nothing}
      .value=${String(value)}
      @change=${(e: Event) => onPick((e.target as HTMLInputElement).value)}
    />
  </label>`;


export /* ---------- render ---------- */
const describe = (host: SwatchesHost) => {
  const g = S(host).g;
  const colors = g.stops.map((s) => hex(s.color)).join(', ');
  const shape =
    g.type === 'linear'
      ? ` at ${Math.round(g.angle)} degrees`
      : g.type === 'radial'
        ? ` ${g.shape}`
        : ` from ${Math.round(g.fromAngle)} degrees`;
  return `${g.repeating ? 'Repeating ' : ''}${g.type} gradient${shape}, colors ${colors}`;
};
