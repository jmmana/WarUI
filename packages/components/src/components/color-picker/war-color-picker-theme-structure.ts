import { type Host, rec, type Rec, priv, camel } from './war-color-picker-theme-internals.js';

const T = 'var(--war-cp-thumb-size, 12px)';

export const THEME_CSS =
  '.panel{background:var(--war-cp-surface,var(--war-color-surface));color:var(--war-cp-text,inherit);' +
  'border-color:var(--war-cp-border-color,var(--war-color-border));border-width:var(--war-cp-border-width,1px);' +
  'border-radius:var(--war-cp-radius,0);box-shadow:var(--war-cp-shadow,none);font-family:var(--war-cp-font-family,inherit);' +
  'padding:var(--war-cp-gap,12px)}' +
  '.panel .layout{gap:var(--war-cp-gap,12px)}' +
  '.panel .area{border-radius:var(--war-cp-area-radius,var(--war-cp-radius,0))}' +
  '.panel .slider{border-radius:var(--war-cp-track-radius,0);border-style:solid;border-width:var(--war-cp-track-border-width,0);border-color:var(--war-color-border);box-sizing:border-box}' +
  `.panel .thumb{width:${T};height:${T};border-radius:var(--war-cp-thumb-shape,50%);border-width:var(--war-cp-thumb-border-width,2px);border-color:var(--war-cp-thumb-border-color,var(--war-color-on-surface));box-shadow:var(--war-cp-thumb-shadow,0 0 0 1px var(--war-color-surface));transition:left var(--war-cp-duration,0s) var(--war-cp-easing,ease),top var(--war-cp-duration,0s) var(--war-cp-easing,ease)}` +
  '.panel .area .thumb{width:var(--war-cp-handle-size,var(--war-cp-thumb-size,12px));height:var(--war-cp-handle-size,var(--war-cp-thumb-size,12px));border-width:var(--war-cp-handle-border-width,2px);border-color:var(--war-cp-handle-border-color,var(--war-color-on-surface));box-shadow:var(--war-cp-handle-shadow,0 0 0 1px var(--war-color-surface))}' +
  '.panel .hue .thumb{width:var(--war-cp-hue-thumb-size,var(--war-cp-thumb-size,12px));height:var(--war-cp-hue-thumb-size,var(--war-cp-thumb-size,12px));border-radius:var(--war-cp-hue-thumb-shape,var(--war-cp-thumb-shape,50%));border-color:var(--war-cp-hue-thumb-border-color,var(--war-cp-thumb-border-color,var(--war-color-on-surface)))}' +
  '.panel .alpha .thumb{width:var(--war-cp-alpha-thumb-size,var(--war-cp-thumb-size,12px));height:var(--war-cp-alpha-thumb-size,var(--war-cp-thumb-size,12px));border-radius:var(--war-cp-alpha-thumb-shape,var(--war-cp-thumb-shape,50%));border-color:var(--war-cp-alpha-thumb-border-color,var(--war-cp-thumb-border-color,var(--war-color-on-surface)))}' +
  ':host([data-handle-fill="color"]) .area .thumb{background:var(--war-cp-handle-fill)}' +
  ':host([data-thumb-fill="value"]) .hue .thumb{background:var(--war-cp-hue-thumb-fill)}' +
  ':host([data-thumb-fill="value"]) .alpha .thumb{background:var(--war-cp-alpha-thumb-fill)}' +
  ':host([data-hue-stops]) .hue{background:var(--war-cp-hue-gradient)}:host([data-hue-stops]) .hue canvas{opacity:0}' +
  '.panel .alpha,.panel .preview{background:conic-gradient(var(--war-cp-checker-color-a,#ffffff) 25%,var(--war-cp-checker-color-b,#cfcfcf) 0 50%,var(--war-cp-checker-color-a,#ffffff) 0 75%,var(--war-cp-checker-color-b,#cfcfcf) 0) 0 0/var(--war-cp-checker-size,8px) var(--war-cp-checker-size,8px)}' +
  ':host([data-checkerboard="off"]) .panel .alpha,:host([data-checkerboard="off"]) .panel .preview{background:none}' +
  '[role="slider"]:focus-visible{outline:var(--war-cp-focus-ring-width,2px) solid var(--war-cp-focus-ring-color,var(--war-color-on-surface));outline-offset:var(--war-cp-focus-ring-offset,2px)}' +
  '[aria-disabled="true"]{opacity:var(--war-cp-disabled-opacity,.5)}' +
  ':host([data-dragging]) .panel .thumb{transition:none}' +
  ':host([data-readonly]) [role="slider"]{cursor:default}' +
  '.panel [part~="outlined"]{outline:var(--war-cp-outline-width,1px) solid}';

const MIN_CSS =
  'canvas{display:block;position:absolute;inset:0;inline-size:100%;block-size:100%}' +
  '[role="slider"]{position:relative}.thumb{position:absolute;transform:translate(-50%,-50%);pointer-events:none}';


const PARTS: [string, string][] = [
  ['.panel', 'panel'],
  ['.layout', 'layout'],
  ['.area', 'area'],
  ['.area .thumb', 'area-handle'],
  ['.slider.hue', 'hue-track'],
  ['.slider.hue .thumb', 'hue-thumb'],
  ['.slider.alpha', 'alpha-track'],
  ['.slider.alpha .thumb', 'alpha-thumb'],
  ['.preview', 'preview'],
  ['.swatch, .sw', 'swatch'],
  ['.trigger', 'trigger'],
  ['input', 'input'],
];

const classes = new WeakMap<Element, Set<string>>();

export function parts(host: Host): void {
  const sr = host.shadowRoot!;
  const maps = rec(host).classNames as
    Record<string, string | ((s: Rec) => string)> | undefined;
  const state = {
    dragging: Boolean(priv(host).gesture),
    disabled: priv(host).disabled,
    readonly: priv(host).readonly,
    value: priv(host).currentValue,
  };
  for (const [selector, part] of PARTS)
    for (const el of sr.querySelectorAll(selector)) {
      if (el.getAttribute('data-war-part') !== part) {
        el.setAttribute('data-war-part', part);
        const have = (el.getAttribute('part') ?? '').split(/\s+/);
        if (!have.includes(part))
          el.setAttribute('part', [...have, part].join(' ').trim());
      }
      const key = part === 'panel' ? 'root' : camel(part);
      const raw = maps?.[key];
      const want = new Set(
        (typeof raw === 'function' ? raw(state) : (raw ?? ''))
          .split(/\s+/)
          .filter(Boolean),
      );
      const had = classes.get(el) ?? new Set<string>();
      for (const c of had) if (!want.has(c)) el.classList.remove(c);
      for (const c of want) el.classList.add(c);
      classes.set(el, want);
    }
}


/* ---- unstyled mode (COLO-A10-F17) ---- */
const saved = new WeakMap<object, CSSStyleSheet[]>();

export function unstyled(host: Host): void {
  const sr = host.shadowRoot!;
  const on = Boolean(rec(host).unstyled);
  const keep =
    (rec(host).unstyled as { keepGradients?: boolean } | undefined)
      ?.keepGradients !== false;
  setAttr(host, 'data-war-unstyled', on ? (keep ? 'gradients' : 'bare') : null);
  const sheets = (sr as unknown as { adoptedStyleSheets?: CSSStyleSheet[] })
    .adoptedStyleSheets;
  if (sheets && on && !saved.has(host)) {
    saved.set(host, [...sheets]);
    (
      sr as unknown as { adoptedStyleSheets: CSSStyleSheet[] }
    ).adoptedStyleSheets = [];
  } else if (sheets && !on && saved.has(host)) {
    (
      sr as unknown as { adoptedStyleSheets: CSSStyleSheet[] }
    ).adoptedStyleSheets = saved.get(host)!;
    saved.delete(host);
  }
  let min = sr.querySelector('style[data-min]');
  if (on && keep && !min) {
    min = host.ownerDocument.createElement('style');
    min.setAttribute('data-min', '');
    min.textContent = MIN_CSS;
    sr.prepend(min);
  } else if ((!on || !keep) && min) min.remove();
}

export const setAttr = (el: Element, name: string, value: string | null) => {
  if (value === null) {
    if (el.hasAttribute(name)) el.removeAttribute(name);
  } else if (el.getAttribute(name) !== value) el.setAttribute(name, value);
};


/* ---- slots and render overrides (COLO-A10-F12, F13) ---- */
type Content = Node | string | null | undefined;

const slotKeys = new WeakMap<Element, string>();

function put(target: Element, key: string, make: () => Content): void {
  if (slotKeys.get(target) === key) return;
  slotKeys.set(target, key);
  const out = make();
  target.replaceChildren(...(out == null ? [] : [out]));
}

export function slots(host: Host): void {
  const sr = host.shadowRoot!;
  const p = priv(host);
  const defs = (rec(host).partSlots ?? {}) as Record<
    string,
    (c: Rec) => Content
  >;
  const context = () => ({
    value: p.currentValue,
    format: p.format,
    setValue: (v: string) => p.setColor(v),
    setFormat: (f: string) => {
      rec(host).format = f;
    },
  });
  for (const name of ['header', 'footer', 'formatToggle']) {
    let box = sr.querySelector<HTMLElement>(`[data-slot="${name}"]`);
    const make = defs[name];
    if (!make) {
      box?.remove();
      continue;
    }
    if (!box) {
      box = host.ownerDocument.createElement('div');
      box.setAttribute('data-slot', name);
      box.setAttribute('part', `slot-${name}`);
      if (name === 'header') sr.prepend(box);
      else sr.append(box);
    }
    put(box, `${p.currentValue}|${p.format}`, () => make(context()));
  }
  const preview = sr.querySelector('.preview');
  const custom = defs.preview;
  if (preview && custom)
    put(preview, `${p.currentValue}|${p.format}`, () => custom(context()));
}

export function renders(host: Host): void {
  const r = rec(host);
  const sr = host.shadowRoot!;
  const c = priv(host).color;
  const dragging = Boolean(priv(host).gesture);
  const focused = sr.activeElement
    ?.closest('[data-panel]')
    ?.getAttribute('data-panel');
  const spots: [string, string, string, { x: number; y: number }][] = [
    [
      'area',
      '.area .thumb',
      'renderAreaHandle',
      { x: c.s / 100, y: 1 - c.v / 100 },
    ],
    ['hue', '.hue .thumb', 'renderThumb', { x: c.h / 360, y: 0.5 }],
    ['alpha', '.alpha .thumb', 'renderThumb', { x: c.a, y: 0.5 }],
  ];
  for (const [panel, selector, prop, position] of spots) {
    const fn = r[prop] as ((s: Rec) => Content) | undefined;
    const el = sr.querySelector(selector);
    if (!el || !fn) continue;
    const state = {
      panel,
      value: priv(host).currentValue,
      position,
      dragging,
      focused: focused === panel,
    };
    put(el, JSON.stringify(state), () => fn(state));
  }
}
