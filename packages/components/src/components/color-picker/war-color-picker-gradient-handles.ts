import type { SwatchesHost } from './features.js';
import { type TemplateResult, nothing, html } from 'lit';
import { S, activeSlot, cfg, setMode, setType, lockedAt, selectStop, setHint, endGesture } from './gradient-state.js';
import type { WarColorPickerGradientType } from './gradient.js';
import { TYPES } from './war-color-picker-gradient-internals.js';
import { beginDrag, handleKey, fromPointer } from './war-color-picker-gradient-drag.js';

export function modeToggle(host: SwatchesHost): TemplateResult | typeof nothing {
  const st = S(host);
  const slot = activeSlot(host);
  const allowed =
    slot?.allowedModes ??
    cfg<string[] | undefined>(host, 'allowedModes', undefined);
  if (!allowed || allowed.length < 2) return nothing;
  return html`<div
    class="gseg"
    role="radiogroup"
    aria-label="Color mode"
    data-mode-toggle
  >
    ${allowed.map(
      (m) =>
        html`<button
          type="button"
          role="radio"
          data-mode=${m}
          aria-checked=${String(st.mode === m)}
          tabindex=${st.mode === m ? 0 : -1}
          @click=${() => setMode(host, m as 'solid' | 'gradient')}
          @keydown=${(e: KeyboardEvent) => {
            const i = allowed.indexOf(m);
            const d =
              e.key === 'ArrowRight' || e.key === 'ArrowDown'
                ? 1
                : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
                  ? -1
                  : 0;
            if (!d) return;
            e.preventDefault();
            const next = allowed[(i + d + allowed.length) % allowed.length]!;
            setMode(host, next as 'solid' | 'gradient');
            host.updateComplete
              .then(() =>
                host.shadowRoot
                  ?.querySelector<HTMLElement>(`[data-mode="${next}"]`)
                  ?.focus(),
              )
              .catch(() => undefined);
          }}
        >
          ${m === 'solid' ? 'Solid' : 'Gradient'}
        </button>`,
    )}
  </div>`;
}

export function typeToggle(host: SwatchesHost) {
  const st = S(host);
  const allowed = cfg<WarColorPickerGradientType[]>(
    host,
    'allowedGradientTypes',
    TYPES,
  );
  if (allowed.length < 2) return nothing;
  return html`<div
    class="gseg"
    role="radiogroup"
    aria-label="Gradient type"
    data-type-toggle
  >
    ${TYPES.filter((t) => allowed.includes(t)).map(
      (t) =>
        html`<button
          type="button"
          role="radio"
          data-type=${t}
          data-type-active=${st.g.type === t ? '' : nothing}
          aria-checked=${String(st.g.type === t)}
          tabindex=${st.g.type === t ? 0 : -1}
          @click=${() => setType(host, t)}
        >
          ${t}
        </button>`,
    )}
  </div>`;
}

/** Renders one stop handle (or the start or end handle of a two-position stop). */
function renderStopHandle(
  host: SwatchesHost,
  i: number,
  part: 'start' | 'end' | undefined,
  n: number,
  span: number,
  ring: boolean,
) {
  const st = S(host);
  const g = st.g;
  const lock = lockedAt(host, i);
  const selected = g.stops[i]!.id === st.sel;
  const frac = (v: number) => (v / span) * 100;
  return html`<button
    type="button"
    class="ghandle"
    role="slider"
    data-stop-handle=${i}
    data-pos=${frac(n)}
    data-angle-pos=${ring ? (frac(n) / 100) * 360 : nothing}
    ?data-removing=${selected && st.removing}
    aria-label=${`Stop ${i + 1}${part ? ` ${part}` : ''}${lock.color || lock.position ? ' locked' : ''}`}
    aria-valuemin="0"
    aria-valuemax=${g.unit === 'px' ? Math.round(span) : 100}
    aria-valuenow=${Math.round(n * 10) / 10}
    aria-valuetext=${ring ? `${Math.round((frac(n) / 100) * 360)} degrees` : `${Math.round(n * 10) / 10}${g.unit}`}
    aria-selected=${String(selected)}
    aria-readonly=${String(lock.position)}
    tabindex=${selected && part !== 'end' ? 0 : -1}
    @focus=${() => selectStop(host, i)}
    @pointerdown=${(e: PointerEvent) => beginDrag(host, e, i, part)}
    @keydown=${(e: KeyboardEvent) => handleKey(host, e, i, part)}
  ></button>`;
}


/** Renders the midpoint hint handle between a stop and the next one. */
function renderHintHandle(host: SwatchesHost, i: number, span: number) {
  const g = S(host).g;
  const s = g.stops[i]!;
  const next = g.stops[i + 1]!;
  const frac = (v: number) => (v / span) * 100;
  const from = s.end ?? s.position;
  const h = g.hints[i] ?? (from + next.position) / 2;
  return html`<button
    type="button"
    class="ghint"
    role="slider"
    data-hint-handle=${i}
    data-pos=${frac(h)}
    aria-label=${`Transition midpoint between stop ${i + 1} and ${i + 2}`}
    aria-valuemin=${from}
    aria-valuemax=${next.position}
    aria-valuenow=${Math.round(h * 10) / 10}
    @keydown=${(e: KeyboardEvent) => {
      const d =
        e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      setHint(host, i, h + d * (e.shiftKey ? 10 : 1));
      endGesture(host);
    }}
    @pointerdown=${(e: PointerEvent) => {
      const el = e.currentTarget as HTMLElement;
      el.setPointerCapture?.(e.pointerId);
      const doc = host.ownerDocument;
      const move = (ev: PointerEvent) =>
        setHint(host, i, fromPointer(host, ev));
      const up = () => {
        doc.removeEventListener('pointermove', move);
        doc.removeEventListener('pointerup', up);
        endGesture(host);
      };
      doc.addEventListener('pointermove', move);
      doc.addEventListener('pointerup', up);
    }}
  ></button>`;
}


export function handles(host: SwatchesHost, span: number, ring: boolean) {
  const st = S(host);
  const g = st.g;
  const total = g.stops.length;
  const frac = (n: number) => (n / span) * 100;
  const out: TemplateResult[] = [];
  g.stops.forEach((s, i) => {
    const two = s.end !== undefined && s.end !== s.position;
    const one = (part: 'start' | 'end' | undefined, n: number) =>
      renderStopHandle(host, i, part, n, span, ring);
    if (two)
      out.push(
        html`<span
          class="gbar"
          data-bar=${i}
          data-pos=${frac(s.position)}
          data-w=${frac(s.end! - s.position)}
          @pointerdown=${(e: PointerEvent) => beginDrag(host, e, i)}
        ></span>`,
        one('start', s.position),
        one('end', s.end!),
      );
    else out.push(one(undefined, s.position));
    const next = g.stops[i + 1];
    if (cfg(host, 'showHints', false) && next) {
      out.push(renderHintHandle(host, i, span));
    }
  });
  void total;
  return out;
}
