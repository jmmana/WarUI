import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import { track } from './teardown.js';

type Rec = Record<string, unknown>;
const rec = (host: SwatchesHost) => host as unknown as Rec;
const str = (v: unknown, fallback: string): string =>
  typeof v === 'string' ? v : fallback;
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
function sync(host: SwatchesHost): void {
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
  const motion = str(r.reducedMotion, 'auto');
  host.toggleAttribute(
    'data-reduced-motion',
    motion === 'always' ||
      (motion === 'auto' && media(host, '(prefers-reduced-motion: reduce)')),
  );
  if (motion === 'never')
    warnOnce(host, queries, 'reducedMotion "never" is not recommended.');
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

/* ---- single-pointer alternatives to dragging (COLO-A08-F19) ---- */
interface Gesture {
  before: Record<string, number>;
}
const drags = new WeakMap<object, Gesture>();
const pickerColor = (host: SwatchesHost) =>
  (host as unknown as { color: Record<string, number> }).color;
function revert(host: SwatchesHost): void {
  const g = drags.get(host);
  if (!g) return;
  drags.delete(host);
  (host as unknown as { input(c: unknown): void }).input({ ...g.before });
}
const STEP_LABELS: Record<string, [string, string]> = {
  hue: ['Decrease hue', 'Increase hue'],
  alpha: ['Decrease opacity', 'Increase opacity'],
};
function stepButtons(host: SwatchesHost): void {
  const root = host.shadowRoot;
  const r = rec(host);
  if (!root) return;
  for (const panel of ['hue', 'alpha']) {
    const section = root.querySelector<HTMLElement>(`[data-panel="${panel}"]`);
    if (!section) continue;
    let bar = section.querySelector<HTMLElement>('.steps');
    if (r.showStepButtons !== true) {
      bar?.remove();
      continue;
    }
    const labels =
      (r.stepButtonLabels as Record<string, [string, string]> | undefined)?.[
        panel
      ] ?? STEP_LABELS[panel]!;
    if (!bar) {
      bar = host.ownerDocument.createElement('div');
      bar.className = 'steps';
      bar.setAttribute('role', 'group');
      for (const dir of [-1, 1]) {
        const b = host.ownerDocument.createElement('button');
        b.type = 'button';
        b.dataset.dir = String(dir);
        b.textContent = dir < 0 ? '−' : '+';
        const press = () => {
          const slider = section.querySelector<HTMLElement>('[role="slider"]');
          slider?.dispatchEvent(
            new KeyboardEvent('keydown', {
              key: dir < 0 ? 'ArrowLeft' : 'ArrowRight',
              bubbles: true,
              composed: true,
              cancelable: true,
            }),
          );
        };
        let hold: ReturnType<typeof setTimeout> | undefined;
        let tick: ReturnType<typeof setInterval> | undefined;
        const stop = () => {
          clearTimeout(hold);
          clearInterval(tick);
        };
        b.addEventListener('click', (e) => {
          if (e.detail === 0 || !tick) press();
        });
        b.addEventListener('pointerdown', () => {
          if (rec(host).stepRepeat === false) return;
          hold = setTimeout(() => (tick = setInterval(press, 120)), 500);
        });
        for (const type of [
          'pointerup',
          'pointerleave',
          'pointercancel',
          'blur',
        ])
          b.addEventListener(type, () => {
            stop();
            setTimeout(() => (tick = undefined), 0);
          });
        bar.append(b);
      }
      section.append(bar);
    }
    const [less, more] = bar.querySelectorAll('button');
    less!.setAttribute('aria-label', labels[0]);
    more!.setAttribute('aria-label', labels[1]);
  }
}
const pointerWired = new WeakSet<object>();
function wirePointer(host: SwatchesHost): void {
  if (pointerWired.has(host) || !host.shadowRoot) return;
  pointerWired.add(host);
  const root = host.shadowRoot;
  root.addEventListener(
    'pointerdown',
    (event) => {
      const t = event.target as HTMLElement;
      const hit = t.closest?.('[role="slider"], .area');
      if (!hit) return;
      if (rec(host).clickToSet === false && !t.closest('.thumb')) {
        event.stopPropagation();
        return;
      }
      drags.set(host, { before: { ...pickerColor(host) } });
    },
    true,
  );
  const doc = host.ownerDocument;
  const end = () => setTimeout(() => drags.delete(host), 0);
  doc.addEventListener('pointerup', end, true);
  doc.addEventListener('pointercancel', () => {
    if (rec(host).pointerCancelBehavior !== 'keep') revert(host);
  });
  doc.addEventListener(
    'keydown',
    (event) => {
      if (
        event.key === 'Escape' &&
        drags.has(host) &&
        rec(host).pointerCancelBehavior !== 'keep'
      ) {
        revert(host);
        host.event('pointerCancel', { reason: 'escape' });
      }
    },
    true,
  );
}

/* ---- swatch grid semantics (COLO-A08-F18) ---- */
function swatchSemantics(host: SwatchesHost): void {
  const root = host.shadowRoot;
  const r = rec(host);
  if (!root) return;
  for (const group of root.querySelectorAll<HTMLElement>('.swatches')) {
    const items = [...group.querySelectorAll<HTMLElement>('.sw:not(.none)')];
    if (
      r.swatchPattern === 'listbox' &&
      group.getAttribute('role') !== 'grid'
    ) {
      group.setAttribute('role', 'listbox');
      for (const sw of items) {
        sw.setAttribute('role', 'option');
        const on =
          sw.getAttribute('aria-checked') ?? sw.getAttribute('aria-selected');
        sw.removeAttribute('aria-checked');
        sw.setAttribute('aria-selected', on ?? 'false');
      }
    }
    const seen = new Map<string, number>();
    items.forEach((sw, index) => {
      const base = sw.dataset.a11yName ?? sw.getAttribute('aria-label') ?? '';
      sw.dataset.a11yName = base;
      let text = base;
      const make = r.swatchLabel as
        ((c: { index: number; label: string }) => string) | undefined;
      if (typeof make === 'function')
        try {
          text = make({ index, label: base }) || base;
        } catch {
          text = base;
        }
      const n = (seen.get(text) ?? 0) + 1;
      seen.set(text, n);
      const same = items.filter(
        (o) => (o.dataset.a11yName ?? '') === base,
      ).length;
      const out = same > 1 && text === base ? `${text}, ${n} of ${same}` : text;
      if (sw.getAttribute('aria-label') !== out)
        sw.setAttribute('aria-label', out);
    });
  }
}
const swatchWired = new WeakSet<object>();
function wireSwatches(host: SwatchesHost): void {
  if (swatchWired.has(host) || !host.shadowRoot) return;
  swatchWired.add(host);
  host.shadowRoot.addEventListener('focusin', (event) => {
    const t = event.target as HTMLElement;
    if (
      rec(host).selectionFollowsFocus === true &&
      t.matches?.('.sw') &&
      t.getAttribute('aria-checked') !== 'true' &&
      t.getAttribute('aria-selected') !== 'true'
    )
      t.click();
  });
  host.addEventListener('swatchSelect', (event) =>
    (rec(host).onSwatchSelect as ((d: unknown) => void) | undefined)?.(
      (event as CustomEvent).detail,
    ),
  );
}

/* ---- popover focus management and trap (COLO-A08-F09, F10) ---- */
type Pop = SwatchesHost & {
  isOpen: boolean;
  requestOpen(o: boolean, r: string): void;
  returnTarget?: HTMLElement;
};
const pop = (host: SwatchesHost) => host as Pop;
const first = (host: SwatchesHost): HTMLElement | null => {
  const root = host.shadowRoot;
  const where = str(rec(host).initialFocus, 'first');
  if (!root) return null;
  const pick = (sel: string) => root.querySelector<HTMLElement>(sel);
  if (where === 'input') return pick('.panel input, .overlay input');
  if (where === 'area' || where === 'hue')
    return pick(`[data-panel="${where}"] [role="slider"]`);
  return pick('.panel [tabindex="0"], .panel input');
};
const inerted = new WeakMap<object, Element[]>();
const inertTracked = new WeakSet<object>();
function releaseInert(host: SwatchesHost): void {
  for (const el of inerted.get(host) ?? []) el.removeAttribute('inert');
  inerted.delete(host);
}
function wireOverlay(host: SwatchesHost): void {
  if (opened.has(host)) return;
  opened.add(host);
  host.addEventListener('openChange', (event) => {
    const { open } = (event as CustomEvent<{ open: boolean }>).detail;
    const r = rec(host);
    if (open) {
      if (r.initialFocus)
        void (
          host as unknown as HTMLElement & { updateComplete: Promise<unknown> }
        ).updateComplete.then(() => setTimeout(() => first(host)?.focus(), 0));
      if (r.inertBackground === true)
        void (
          host as unknown as { updateComplete: Promise<unknown> }
        ).updateComplete.then(() => {
          releaseInert(host);
          const list: Element[] = [];
          for (
            let node: Element = host;
            node.parentElement;
            node = node.parentElement
          )
            for (const sib of node.parentElement.children)
              if (
                sib !== node &&
                !sib.hasAttribute('inert') &&
                sib.tagName !== 'SCRIPT'
              ) {
                sib.setAttribute('inert', '');
                list.push(sib);
              }
          inerted.set(host, list);
          if (!inertTracked.has(host)) {
            inertTracked.add(host);
            track(host, () => {
              inertTracked.delete(host);
              releaseInert(host);
            });
          }
        });
    } else {
      releaseInert(host);
      setTimeout(() => {
        const doc = host.ownerDocument;
        if (r.returnFocus === false) {
          if (doc.activeElement === host)
            (host.shadowRoot?.activeElement as HTMLElement | null)?.blur();
          return;
        }
        if (!doc.activeElement || doc.activeElement === doc.body)
          (pop(host).returnTarget?.isConnected
            ? pop(host).returnTarget
            : (host as unknown as HTMLElement)
          )?.focus?.();
      }, 0);
    }
  });
  const root = host.shadowRoot!;
  root.addEventListener(
    'keydown',
    (event) => {
      const e = event as KeyboardEvent;
      if (e.key !== 'Tab' || !pop(host).isOpen) return;
      const r = rec(host);
      const items = [
        ...root.querySelectorAll<HTMLElement>(
          '.overlay [tabindex="0"], .overlay input, .overlay button',
        ),
      ].filter((n) => !n.hasAttribute('disabled'));
      const order = r.tabOrder as string[] | undefined;
      const list = order?.length
        ? order.flatMap((p) =>
            items.filter((n) => n.closest(`[data-panel="${p}"]`)),
          )
        : items;
      const active = root.activeElement as HTMLElement | null;
      const edge = e.shiftKey
        ? active === list[0]
        : active === list[list.length - 1];
      if (r.trapFocus === false) {
        if (edge && r.closeOnBlur === true)
          pop(host).requestOpen(false, 'blur');
        e.stopPropagation();
        return;
      }
      if (edge) {
        host.event('focusEscapeAttempt', { shift: e.shiftKey });
        (r.onFocusEscapeAttempt as ((d: unknown) => void) | undefined)?.({
          shift: e.shiftKey,
        });
      }
      if (order?.length && list.length) {
        e.preventDefault();
        e.stopPropagation();
        const at = active ? list.indexOf(active) : -1;
        const next = (at + (e.shiftKey ? -1 : 1) + list.length) % list.length;
        list[next]!.focus();
      }
    },
    true,
  );
}
const opened = new WeakSet<object>();
function label(host: SwatchesHost): void {
  const trigger =
    host.shadowRoot?.querySelector<HTMLElement>('.trigger .swatch');
  const r = rec(host);
  if (!trigger || (!r.triggerLabel && !r.colorNameMode)) return;
  const name = (host as unknown as { getColorName(): string }).getColorName();
  const text = `${str(r.triggerLabel, 'Choose color')}${name ? `: ${name}` : ''}`;
  if (trigger.getAttribute('aria-label') !== text)
    trigger.setAttribute('aria-label', text);
}
for (const name of [
  'initialFocus',
  'returnFocus',
  'triggerLabel',
  'trapFocus',
  'inertBackground',
  'tabOrder',
  'onFocusEscapeAttempt',
  'closeOnBlur',
])
  WarColorPicker.createProperty(name, { attribute: false });
Object.defineProperty(WarColorPicker.prototype, 'close', {
  value(this: SwatchesHost, reason = 'programmatic') {
    pop(this).requestOpen(false, reason);
  },
});
features.after.push((host) => {
  wirePointer(host);
  stepButtons(host);
  wireSwatches(host);
  swatchSemantics(host);
  wireOverlay(host);
  label(host);
});
features.after.push(sync);
