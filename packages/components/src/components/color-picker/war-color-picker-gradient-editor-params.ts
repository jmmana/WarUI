import type { SwatchesHost } from './features.js';
import { setAngle, S, apply, setRepeating, setRepeatLength, setCenter, cfg, rec } from './gradient-state.js';
import { html, nothing } from 'lit';
import { cloneGradient } from './gradient.js';
import type { GradientModel } from './war-color-picker-gradient-editor-stops.js';
import { dial, selectEl, numberField } from './war-color-picker-gradient-fields.js';
import { KEYWORDS } from './war-color-picker-gradient-internals.js';

/** Sets the linear angle (and corner) from a direction keyword. */
function applyKeywordAngle(host: SwatchesHost, k: string): void {
  const label = k.slice(3);
  setAngle(
    host,
    Number(
      Object.entries({
        top: 0,
        'top right': 45,
        right: 90,
        'bottom right': 135,
        bottom: 180,
        'bottom left': 225,
        left: 270,
        'top left': 315,
      }).find(([n]) => n === label)![1],
    ),
    label.includes(' ') ? label : undefined,
  );
}


/** Renders the angle dial and the direction keyword buttons. */
function renderAnglePresets(host: SwatchesHost, g: GradientModel) {
  return g.type === 'linear'
        ? html`${dial(host, 'Angle', g.angle, 'angle')}
            <span class="gseg" data-presets>
              ${KEYWORDS.map(
                (k) =>
                  html`<button
                    type="button"
                    data-keyword=${k}
                    @click=${() => applyKeywordAngle(host, k)}
                  >
                    ${k}
                  </button>`,
              )}
            </span>`
        : nothing;
}


/** Renders the radial shape and size selects. */
function renderRadialControls(host: SwatchesHost, g: GradientModel) {
  const radial = g.type === 'radial';
  return radial
        ? html`${selectEl(
            host,
            'Shape',
            g.shape,
            ['circle', 'ellipse'],
            (v) => {
              const n = cloneGradient(S(host).g);
              n.shape = v as 'circle';
              apply(host, n, 'change shape');
            },
            'shape',
          )}
          ${selectEl(
            host,
            'Size',
            [
              'closest-side',
              'closest-corner',
              'farthest-side',
              'farthest-corner',
            ].includes(g.size)
              ? g.size
              : 'farthest-corner',
            [
              'closest-side',
              'closest-corner',
              'farthest-side',
              'farthest-corner',
            ],
            (v) => {
              const n = cloneGradient(S(host).g);
              n.size = v;
              apply(host, n, 'change size');
            },
            'size',
          )}`
        : nothing;
}


/** Renders the repeating switch and the pattern length field. */
function renderRepeatControls(host: SwatchesHost, g: GradientModel) {
  return html`<label class="gfield"
    ><input
      type="checkbox"
      role="switch"
      data-repeating
      aria-checked=${String(g.repeating)}
      .checked=${g.repeating}
      @change=${(e: Event) => setRepeating(host, (e.target as HTMLInputElement).checked)}
    />
    Repeating</label
  >
  ${
    g.repeating
      ? numberField(
          'Pattern length',
          g.stops[g.stops.length - 1]!.position,
          'repeat-length',
          (v) => setRepeatLength(host, Number(v)),
        )
      : nothing
  }`;
}


/** Renders the type-specific gradient parameters. */
export function renderParams(host: SwatchesHost) {
  const g = S(host).g;
  const radial = g.type === 'radial';
  const conic = g.type === 'conic';
  return html`<div class="grow" data-params>
  ${g.type === 'linear' ? renderAnglePresets(host, g) : nothing}
  ${radial ? renderRadialControls(host, g) : nothing}
  ${
    radial || conic
      ? html`${numberField('Center X', g.center.x, 'center-x', (v) => setCenter(host, Number(v), S(host).g.center.y), { min: 0, max: 100 })}
        ${numberField('Center Y', g.center.y, 'center-y', (v) => setCenter(host, S(host).g.center.x, Number(v)), { min: 0, max: 100 })}`
      : nothing
  }
  ${
    conic
      ? html`${dial(host, 'From angle', g.fromAngle, 'from')}
        ${selectEl(
          host,
          'Track',
          cfg<string>(host, 'conicTrackStyle', 'linear'),
          ['linear', 'ring'],
          (v) => {
            rec(host).conicTrackStyle = v;
          },
          'track-style',
        )}`
      : nothing
  }
  ${renderRepeatControls(host, g)}
</div>`;
}
