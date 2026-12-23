import type { SwatchesHost } from './features.js';
import { S, cfg, setInterpolation, setGradient, undo, redo } from './gradient-state.js';
import { html, nothing, type TemplateResult } from 'lit';
import { isPolar } from './gradient.js';
import { selectEl } from './war-color-picker-gradient-fields.js';
import { displayText, copyText } from './war-color-picker-gradient-slots.js';
import { hex } from './war-color-picker-gradient-internals.js';
import { contrastOf, contrastBlock } from './war-color-picker-gradient-contrast.js';
import { typeToggle } from './war-color-picker-gradient-handles.js';
import { renderPreview, renderTrack, renderStopControls } from './war-color-picker-gradient-editor-stops.js';
import { renderParams } from './war-color-picker-gradient-editor-params.js';

/** Renders the interpolation space and hue method selects. */
function renderInterpolation(host: SwatchesHost) {
  const g = S(host).g;
  return cfg(host, 'showInterpolation', false)
      ? html`<div class="grow" data-interpolation>
          ${selectEl(host, 'Interpolation space', g.space ?? '', ['', 'srgb', 'srgb-linear', 'oklab', 'oklch', 'lab', 'lch', 'hsl'], (v) => setInterpolation(host, v, v && isPolar(v) ? undefined : ''), 'space')}
          ${isPolar(g.space) ? selectEl(host, 'Hue interpolation', g.hue ?? 'shorter', ['shorter', 'longer', 'increasing', 'decreasing'], (v) => setInterpolation(host, undefined, v), 'hue') : nothing}
          <span class="ghelp"
            >Perceptual spaces such as oklch keep mid-tones vivid instead of
            dull ones.</span
          >
        </div>`
      : nothing;
}


/** Renders the CSS output and its copy button. */
function renderOutputRow(host: SwatchesHost) {
  const st = S(host);
  return cfg(host, 'showOutput', true)
      ? html`<div class="grow" data-output-row>
          <pre
            class="gout"
          ><code data-output tabindex="0">${displayText(host)}</code></pre>
          <button
            type="button"
            data-copy
            aria-label="Copy CSS gradient"
            @click=${() => void copyText(host)}
          >
            ${st.copied ? 'Copied' : 'Copy'}
          </button>
        </div>`
      : nothing;
}


/** Renders the paste-a-gradient input, apply button and error. */
function renderPasteRow(host: SwatchesHost) {
  const st = S(host);
  return cfg(host, 'showPaste', false)
      ? html`<div class="grow" data-paste>
          <label class="gfield"
            >Paste CSS gradient
            <input
              type="text"
              data-paste-input
              aria-describedby="gradient-error"
            />
          </label>
          <button
            type="button"
            data-apply
            @click=${(e: Event) => {
              const input = (
                e.currentTarget as HTMLElement
              ).parentElement!.querySelector<HTMLInputElement>(
                '[data-paste-input]',
              )!;
              setGradient(host, input.value, { history: true });
            }}
          >
            Apply
          </button>
          <p
            class="gerr"
            id="gradient-error"
            data-error
            role="status"
            aria-live="polite"
          >
            ${st.error ? `${st.error.message} (at ${st.error.offset})` : ''}
          </p>
        </div>`
      : nothing;
}


/** Renders the undo and redo buttons. */
function renderHistoryRow(host: SwatchesHost) {
  const st = S(host);
  return cfg(host, 'showHistory', false) ||
    (cfg(host, 'historyLimit', 100) > 0 && cfg(host, 'showHistory', false))
      ? html`<div class="grow" data-history>
          <button
            type="button"
            data-undo
            aria-disabled=${String(st.past.length === 0)}
            @click=${() => undo(host)}
          >
            Undo
          </button>
          <button
            type="button"
            data-redo
            aria-disabled=${String(st.future.length === 0)}
            @click=${() => redo(host)}
          >
            Redo
          </button>
        </div>`
      : nothing;
}


/** Renders the ordered list of stops. */
function renderOrderList(host: SwatchesHost) {
  const g = S(host).g;
  return cfg(host, 'showOrderList', false)
      ? html`<ol data-order>
          ${g.stops.map((s) => html`<li data-order-item>${hex(s.color)} ${s.position}${g.unit}</li>`)}
        </ol>`
      : nothing;
}


export function editor(host: SwatchesHost): TemplateResult {
  const st = S(host);
  const g = st.g;
  const ring =
    g.type === 'conic' &&
    cfg<string>(host, 'conicTrackStyle', 'linear') === 'ring';
  const span =
    g.unit === 'px'
      ? Math.max(100, ...g.stops.map((s) => s.end ?? s.position))
      : 100;
  const worst =
    cfg(host, 'showWorstCase', true) && cfg(host, 'contrastCheck', false)
      ? contrastOf(host)
      : undefined;
  return html`
    ${typeToggle(host)}
    ${renderPreview(host)}
    ${renderTrack(host, span, ring, worst)}
    ${renderStopControls(host)}
    ${renderParams(host)}
    ${renderInterpolation(host)}
    ${renderOutputRow(host)}
    ${renderPasteRow(host)}
    ${renderHistoryRow(host)}
    ${contrastBlock(host)}
    ${renderOrderList(host)}
  `;
}
