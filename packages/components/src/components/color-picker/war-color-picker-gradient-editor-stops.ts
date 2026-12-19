import { S, setCenter, endGesture, cfg, css, selIndex, selStop, setStopPosition, replace, lockedAt, addStop, removeStop, makeHardEdge } from './gradient-state.js';
import type { SwatchesHost } from './features.js';
import { html, nothing } from 'lit';
import { cloneGradient } from './gradient.js';
import { describe } from './war-color-picker-gradient-fields.js';
import { contrastOf } from './war-color-picker-gradient-contrast.js';
import { hex } from './war-color-picker-gradient-internals.js';
import { trackClick } from './war-color-picker-gradient-drag.js';
import { handles } from './war-color-picker-gradient-handles.js';

export type GradientModel = ReturnType<typeof S>['g'];


/** Nudges the gradient centre with the arrow keys. */
function handleCenterKey(host: SwatchesHost, e: KeyboardEvent): void {
    const step = e.shiftKey ? 10 : 1;
    const dx =
      e.key === 'ArrowRight'
        ? step
        : e.key === 'ArrowLeft'
          ? -step
          : 0;
    const dy =
      e.key === 'ArrowDown'
        ? step
        : e.key === 'ArrowUp'
          ? -step
          : 0;
    if (!dx && !dy) return;
    e.preventDefault();
    setCenter(
      host,
      S(host).g.center.x + dx,
      S(host).g.center.y + dy,
    );
    endGesture(host);
}


/** Drags the gradient centre inside the preview box. */
function startCenterDrag(host: SwatchesHost, e: PointerEvent): void {
    const box = (e.currentTarget as HTMLElement)
      .parentElement!;
    (e.currentTarget as HTMLElement).setPointerCapture?.(
      e.pointerId,
    );
    const doc = host.ownerDocument;
    const move = (ev: PointerEvent) => {
      const r = box.getBoundingClientRect();
      setCenter(
        host,
        ((ev.clientX - r.left) / (r.width || 1)) * 100,
        ((ev.clientY - r.top) / (r.height || 1)) * 100,
      );
    };
    const up = () => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', up);
      endGesture(host);
    };
    doc.addEventListener('pointermove', move);
    doc.addEventListener('pointerup', up);
}


/** Renders the gradient preview with the draggable centre handle. */
export function renderPreview(host: SwatchesHost) {
  const g = S(host).g;
  const radial = g.type === 'radial';
  const conic = g.type === 'conic';
  return cfg(host, 'showPreview', true)
      ? html`<div
          class="gpreview"
          role="img"
          aria-label=${describe(host)}
          data-preview
          data-size=${cfg(host, 'previewSize', 'medium')}
          data-css=${css(host, { minimal: false })}
        >
          ${
            (radial || conic) && cfg(host, 'showCenter', true)
              ? html`<button
                  type="button"
                  class="gcenter"
                  data-center
                  data-cx=${g.center.x}
                  data-cy=${g.center.y}
                  aria-label="Gradient center"
                  aria-valuetext=${`${g.center.x}% horizontal, ${g.center.y}% vertical`}
                  @keydown=${(e: KeyboardEvent) => handleCenterKey(host, e)}
                  @pointerdown=${(e: PointerEvent) => startCenterDrag(host, e)}
                ></button>`
              : nothing
          }
        </div>`
      : nothing;
}


/** Renders the stop track with its handles and worst-case marker. */
export function renderTrack(host: SwatchesHost,
  span: number,
  ring: boolean,
  worst: ReturnType<typeof contrastOf>) {
  const g = S(host).g;
  return html`<div
  class="gtrack"
  data-track
  data-span=${span}
  data-ring=${ring ? '' : nothing}
  data-css=${`linear-gradient(90deg, ${g.stops.map((s) => `${hex(s.color)} ${(s.position / span) * 100}%`).join(', ')})`}
  @click=${(e: MouseEvent) => trackClick(host, e)}
>
  ${handles(host, span, ring)}
  ${worst ? html`<span class="gmarker" data-marker data-pos=${worst.at * 100}></span>` : nothing}
</div>`;
}


/** Renders the numeric position field of the selected stop. */
function renderPositionField(host: SwatchesHost) {
  const st = S(host);
  const g = st.g;
  const idx = selIndex(st);
  const stop = selStop(st);
  const unit = cfg<'%' | 'px'>(host, 'positionUnit', '%');
  const prec = cfg(host, 'positionPrecision', 1);
  const length = cfg(host, 'gradientLength', 100);
  const shown =
    g.unit === '%' && unit === 'px'
      ? (stop.position / 100) * length
      : stop.position;
  return html`
  <label class="gfield"
    >Stop ${idx + 1} position
    <input
      type="number"
      class="gnum"
      data-position
      aria-label=${`Stop ${idx + 1} position`}
      .value=${String(Math.round(shown * 10 ** prec) / 10 ** prec)}
      @change=${(e: Event) => {
        const input = e.target as HTMLInputElement;
        setStopPosition(host, idx, input.value);
        input.value = String(
          Math.round(
            (S(host).g.stops[selIndex(S(host))]!.position /
              (g.unit === '%' && unit === 'px' ? 100 / length : 1)) *
              10 ** prec,
          ) /
            10 ** prec,
        );
      }}
    />
    ${g.unit === '%' ? unit : g.unit}
  </label>
  `;
}


/** Renders the colour and position lock toggles. */
function renderLockButtons(host: SwatchesHost) {
  const g = S(host).g;
  const stop = selStop(S(host));
  return cfg(host, 'showLocks', false) || cfg(host, 'lockEndpoints', false)
      ? html`<button
            type="button"
            data-lock-color
            aria-pressed=${String(Boolean(stop.locked))}
            @click=${() => {
              stop.locked = !stop.locked;
              replace(host, cloneGradient(g));
            }}
          >
            Lock color
          </button>
          <button
            type="button"
            data-lock-position
            aria-pressed=${String(Boolean(stop.lockPosition))}
            @click=${() => {
              stop.lockPosition = !stop.lockPosition;
              replace(host, cloneGradient(g));
            }}
          >
            Lock position
          </button>`
      : nothing;
}


/** Renders the add, remove, position, lock and hard-edge controls. */
export function renderStopControls(host: SwatchesHost) {
  const st = S(host);
  const g = st.g;
  const idx = selIndex(st);
  const lock = lockedAt(host, idx);
  const atMin = g.stops.length <= cfg(host, 'minStops', 2);
  return html`<div class="grow" data-stop-controls>
  <button
    type="button"
    data-add
    aria-label="Add stop"
    ?disabled=${g.stops.length >= cfg(host, 'maxStops', 10)}
    @click=${() => addStop(host)}
  >
    Add stop
  </button>
  <button
    type="button"
    data-remove
    aria-label=${`Remove stop ${idx + 1} of ${g.stops.length}`}
    aria-disabled=${String(atMin || lock.remove)}
    @click=${() => removeStop(host)}
  >
    Remove
  </button>
  ${renderPositionField(host)}
  ${renderLockButtons(host)}
  ${cfg(host, 'showHardEdge', false) ? html`<button type="button" data-hard-edge @click=${() => makeHardEdge(host)}>Make hard edge</button>` : nothing}
</div>`;
}
