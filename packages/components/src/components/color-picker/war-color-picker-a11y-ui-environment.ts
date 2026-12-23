import type { SwatchesHost } from './features.js';
import { WarColorPicker } from './war-color-picker.js';
import { rec, type Rec, str } from './war-color-picker-a11y-ui-internals.js';

const TARGETS =
  'button, input, select, [role="slider"], [role="radio"], [role="gridcell"], [role="tab"], .swatch';


/**
 * Forced-colors rules name no colour: the browser maps omitted border, outline
 * and text colours to its system palette, and surfaces keep their own colours.
 */
const FORCED =
  '.area,.slider,.sw{forced-color-adjust:none;border:1px solid}' +
  '.thumb{outline:2px solid;outline-offset:1px}' +
  '[role="slider"]:focus-visible,button:focus-visible,input:focus-visible{outline:2px auto}' +
  'button,input,select{border:1px solid}';


/** Chrome styles that depend on the accessibility options of one picker. */
function css(host: SwatchesHost): string {
  const r = rec(host);
  const dual = r.focusRingStyle !== 'theme';
  const w = 'var(--war-focus-ring-width, 2px)';
  const outer = 'var(--war-focus-ring-outer, var(--war-color-on-surface))';
  const inner = 'var(--war-focus-ring-inner, var(--war-color-surface))';
  const ring = `outline:${w} solid ${outer};outline-offset:${w};${dual ? `box-shadow:0 0 0 ${w} ${inner};` : ''}`;
  const min = `${Number(r.minTargetSize) || 24}px`;
  return (
    `[role="slider"]:focus-visible,.split-v:focus-visible{${ring}position:relative;z-index:1}` +
    `[role="slider"]:focus-visible .thumb,:host([data-force-focus]) [role="slider"] .thumb{${ring}}` +
    `:host([data-force-focus]) [role="slider"]{${ring}}` +
    `.sw[aria-checked="true"]::after,.sw[aria-selected="true"]::after{content:"\\2713";display:grid;place-items:center;font-weight:700;color:var(--war-color-on-surface);text-shadow:0 0 2px var(--war-color-surface),0 0 2px var(--war-color-surface)}` +
    `:host{--war-target-min:${min}}` +
    `.overlay{padding:calc(${w} * 2)}` +
    `.steps{display:flex;gap:4px;margin-block-start:4px}.steps button{min-inline-size:var(--war-target-min,24px)}` +
    `${TARGETS}{min-block-size:var(--war-target-min,24px)}` +
    `:host([data-contrast="high"]) *{border-width:var(--war-hc-border-width,2px);border-color:var(--war-color-on-surface)}` +
    `:host([data-contrast="high"]) input::placeholder{opacity:1;color:var(--war-color-on-surface)}` +
    `:host([data-reduced-motion]) *{transition:none!important;animation:none!important}` +
    `@media (forced-colors:active){${FORCED}}` +
    `:host([data-forced-colors="emulated"]){${FORCED}}`
  );
}

const queries = new WeakSet<object>();

function media(host: SwatchesHost, query: string): boolean {
  return host.ownerDocument.defaultView?.matchMedia?.(query).matches ?? false;
}

const warned = new WeakSet<object>();

function warnOnce(host: SwatchesHost, key: object, text: string): void {
  if (rec(host).devWarnings === false || warned.has(key)) return;
  warned.add(key);
  console.warn(`WarColorPicker: ${text}`);
}

/** Sets the contrast attribute and emits a change event when it flips. */
function syncContrastMode(host: SwatchesHost, r: Rec): void {
  const mode = str(r.contrast, 'auto');
  const high =
    mode === 'high' ||
    (mode === 'auto' && media(host, '(prefers-contrast: more)'));
  const want = high ? 'high' : 'standard';
  const previous = host.getAttribute('data-contrast');
  if (previous !== want) {
    host.setAttribute('data-contrast', want);
    if (previous !== null) {
      const detail = { mode: want, source: mode };
      host.event('contrastModeChange', detail);
      (r.onContrastModeChange as ((d: unknown) => void) | undefined)?.(detail);
    }
  }
}


/** Re-renders the host when a forced-colors, contrast or motion query changes. */
function watchMediaQueries(host: SwatchesHost): void {
  const view = host.ownerDocument.defaultView;
  if (!queries.has(host) && view?.matchMedia) {
    queries.add(host);
    for (const q of [
      '(forced-colors: active)',
      '(prefers-contrast: more)',
      '(prefers-reduced-motion: reduce)',
    ])
      view
        .matchMedia(q)
        .addEventListener?.('change', () => host.requestUpdate());
  }
}


export function sync(host: SwatchesHost): void {
  const root = host.shadowRoot;
  if (!root) return;
  const r = rec(host);
  let style = root.querySelector<HTMLStyleElement>('style[data-a11y-ui]');
  const text = css(host);
  if (!style) {
    style = host.ownerDocument.createElement('style');
    style.dataset.a11yUi = '';
    root.append(style);
  }
  if (style.textContent !== text) style.textContent = text;
  host.toggleAttribute('data-force-focus', r.forceFocusRing === true);
  if (r.forcedColorsEmulate === true)
    host.setAttribute('data-forced-colors', 'emulated');
  else if (media(host, '(forced-colors: active)'))
    host.setAttribute(
      'data-forced-colors',
      str(r.forcedColorsStrategy, 'auto'),
    );
  else host.removeAttribute('data-forced-colors');
  syncContrastMode(host, r);
  const motion = str(r.reducedMotion, 'auto');
  host.toggleAttribute(
    'data-reduced-motion',
    motion === 'always' ||
      (motion === 'auto' && media(host, '(prefers-reduced-motion: reduce)')),
  );
  if (motion === 'never')
    warnOnce(host, queries, 'reducedMotion "never" is not recommended.');
  watchMediaQueries(host);
  const token = getComputedStyle(host)
    .getPropertyValue('--war-focus-ring-inner')
    .trim();
  if (/^(transparent|none)$/i.test(token))
    warnOnce(
      host,
      root,
      'a transparent focus ring colour hides keyboard focus.',
    );
  const small = Number(r.swatchSize); // numeric sizes only
  if (small && small < (Number(r.minTargetSize) || 24))
    warnOnce(
      host,
      style,
      `swatchSize ${small} is below the minimum target size; spacing compensation applies.`,
    );
}

/** Interactive elements whose hit area is smaller than the minimum target size. */
function auditTargets(
  host: SwatchesHost,
): { element: Element; width: number; height: number }[] {
  const min = Number(rec(host).minTargetSize) || 24;
  return [...(host.shadowRoot?.querySelectorAll(TARGETS) ?? [])]
    .map((element) => {
      const box = element.getBoundingClientRect();
      return { element, width: box.width, height: box.height };
    })
    .filter((t) => t.width < min || t.height < min);
}

for (const name of [
  'focusRingStyle',
  'forceFocusRing',
  'forcedColorsStrategy',
  'forcedColorsEmulate',
  'contrast',
  'onContrastModeChange',
  'reducedMotion',
  'animateThumb',
  'minTargetSize',
])
  WarColorPicker.createProperty(name, { attribute: false });

Object.defineProperties(WarColorPicker.prototype, {
  auditTargets: {
    value(this: SwatchesHost) {
      return auditTargets(this);
    },
  },
  suggestedDensity: {
    get(this: SwatchesHost) {
      return media(this, '(pointer: coarse)') ? 'comfortable' : 'default';
    },
  },
});
