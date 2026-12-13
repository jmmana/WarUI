import { features, type SwatchesHost } from './features.js';
import {
  clamp,
  normalize,
  parseColor,
  serializeColor,
  type WarColorPickerColor,
} from './color.js';
import { alphaText, message } from './war-color-picker-a11y.js';
import {
  formatHue,
  formatNumber,
  formatPercent,
  getMessage,
  localeOf,
  parsePercent,
  rec,
  resolvedDirection,
} from './war-color-picker-i18n.js';
import {
  describeName,
  resolveColorName,
  suggestColorNames,
} from './war-color-picker-i18n-names.js';

type Full = Required<WarColorPickerColor>;
type Host = SwatchesHost & HTMLElement;
const priv = (host: SwatchesHost) =>
  host as unknown as {
    color: Full;
    disabled: boolean;
    readonly: boolean;
    input(c: WarColorPickerColor): void;
    commit(before: WarColorPickerColor): void;
    key(event: KeyboardEvent, panel: string): void;
    setColor(c: WarColorPickerColor | string): void;
    panelId: string;
  };

const CSS =
  ':host([data-dir="rtl"]){direction:rtl}:host([data-dir="ltr"]){direction:ltr}' +
  ':host([data-mirror~="hue"]) [data-panel="hue"] .slider,' +
  ':host([data-mirror~="alpha"]) [data-panel="alpha"] .slider,' +
  ':host([data-mirror~="area"]) [data-panel="area"] .area{transform:scaleX(-1)}' +
  '[data-i18n]{display:grid;gap:4px;margin-block-start:8px;font-size:12px}' +
  '[data-i18n] input{min-inline-size:0;inline-size:100%;box-sizing:border-box}';
const dirs = new WeakMap<object, string>();
const wired = new WeakSet<object>();

/** Panels whose horizontal axis is mirrored in the current direction. */
function mirrored(host: Host): Set<string> {
  const out = new Set<string>();
  if (resolvedDirection(host) !== 'rtl') return out;
  const r = rec(host);
  const vertical = r.sliderOrientation === 'vertical';
  if (r.mirrorSliders !== false && !vertical) {
    out.add('hue');
    out.add('alpha');
  }
  if (r.mirrorColorArea === true) out.add('area');
  return out;
}

function wire(host: Host): void {
  if (wired.has(host) || !host.shadowRoot) return;
  wired.add(host);
  const sr = host.shadowRoot;
  sr.addEventListener(
    'pointerdown',
    (raw) => {
      const e = raw as PointerEvent;
      const slider = (e.target as Element).closest?.<HTMLElement>(
        '[role="slider"]',
      );
      const panel = slider?.closest<HTMLElement>('[data-panel]')?.dataset.panel;
      const p = priv(host);
      if (!slider || !panel || !mirrored(host).has(panel)) return;
      if (p.disabled || p.readonly || e.button > 0) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      const start = { ...p.color };
      slider.setPointerCapture?.(e.pointerId);
      const apply = (ev: PointerEvent) => {
        const rect = slider.getBoundingClientRect();
        const x = clamp(1 - (ev.clientX - rect.left) / (rect.width || 1), 1);
        const y = clamp((ev.clientY - rect.top) / (rect.height || 1), 1);
        const c = { ...p.color };
        if (panel === 'hue') c.h = x * 360;
        else if (panel === 'alpha') c.a = x;
        else {
          c.s = x * 100;
          c.v = (1 - y) * 100;
        }
        p.input(c);
      };
      const up = (ev: PointerEvent) => {
        apply(ev);
        slider.removeEventListener('pointermove', apply);
        slider.removeEventListener('pointerup', up);
        slider.releasePointerCapture?.(ev.pointerId);
        p.commit(start);
      };
      apply(e);
      slider.addEventListener('pointermove', apply);
      slider.addEventListener('pointerup', up);
    },
    true,
  );
  sr.addEventListener(
    'keydown',
    (raw) => {
      const e = raw as KeyboardEvent;
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const panel = (e.target as Element).closest?.<HTMLElement>('[data-panel]')
        ?.dataset.panel;
      if (!panel || !mirrored(host).has(panel)) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      priv(host).key(
        new KeyboardEvent('keydown', {
          key: e.key === 'ArrowLeft' ? 'ArrowRight' : 'ArrowLeft',
          shiftKey: e.shiftKey,
          altKey: e.altKey,
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          bubbles: true,
          cancelable: true,
        }),
        panel,
      );
    },
    true,
  );
}

const localizing = (host: Host): boolean => {
  const r = rec(host);
  return (
    localeOf(host).toLowerCase() !== 'en' ||
    Boolean(r.catalogs || r.showMessageKeys || r.channelLabelStyle)
  );
};
const setText = (el: Element, text: string) => {
  if (el.textContent !== text) el.textContent = text;
};
const setAttr = (el: Element, name: string, value: string) => {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
};

function labels(host: Host): void {
  const sr = host.shadowRoot!;
  if (!localizing(host)) return;
  const r = rec(host);
  const style = String(r.channelLabelStyle ?? 'short');
  for (const input of sr.querySelectorAll<HTMLInputElement>('input[data-f]')) {
    const key = input.dataset.f!;
    if (key === 'hex') {
      setAttr(input, 'aria-label', getMessage(host, 'hex'));
      continue;
    }
    if (!/^[rgbhslva]$/.test(key)) continue;
    setAttr(input, 'aria-label', getMessage(host, `ch.${key}.full`));
    const span = input.closest('label')?.firstElementChild;
    if (span && key !== 'a')
      setText(
        span,
        style === 'none'
          ? ''
          : getMessage(
              host,
              `ch.${key}.${style === 'full' ? 'full' : 'short'}`,
            ),
      );
  }
  const group = sr.querySelector('.fields[role="group"]');
  if (group) setAttr(group, 'aria-label', getMessage(host, 'fields'));
  const custom: Record<string, string> = {
    hue: 'hueLabel',
    alpha: 'alphaLabel',
    area: 'areaLabel',
  };
  for (const [panel, prop] of Object.entries(custom)) {
    const el = sr.querySelector(`[data-panel="${panel}"] [role="slider"]`);
    if (el && !r[prop] && !el.hasAttribute('aria-labelledby'))
      setAttr(el, 'aria-label', getMessage(host, panel));
  }
}

/** Localized aria-valuetext of one axis, from the message templates. */
export function valueTextOf(host: Host, axis: string): string {
  const c = priv(host).color;
  if (axis === 'alpha') return alphaText(host, c.a);
  if (axis === 'hue') return message(host, 'hueText', { n: Math.round(c.h) });
  return message(host, 'areaText', {
    s: Math.round(c.s),
    v: Math.round(c.v),
  });
}
function valueTexts(host: Host): void {
  const r = rec(host);
  if (r.colorNameMode || r.valueTextFormat || r.verbosity !== undefined) return;
  for (const p of ['hue', 'alpha', 'area']) {
    const el = host.shadowRoot!.querySelector(
      `[data-panel="${p}"] [role="slider"]`,
    );
    if (el) setAttr(el, 'aria-valuetext', valueTextOf(host, p));
  }
}
function tooltips(host: Host): void {
  const on = Boolean(rec(host).showColorName);
  const sheet = [...host.shadowRoot!.querySelectorAll('style')]
    .map((x) => x.textContent ?? '')
    .join('');
  for (const sw of host.shadowRoot!.querySelectorAll<HTMLElement>('.sw')) {
    const raw = new RegExp(
      `\\.sw\\[data-i="${sw.dataset.i}"\\]\\{--sw:([^;}]+)`,
    ).exec(sheet)?.[1];
    const c = raw ? parseColor(raw) : undefined;
    const text = on && c ? describeName(host, normalize(c)) : undefined;
    if (text) setAttr(sw, 'title', text);
    else if (sw.hasAttribute('title')) sw.removeAttribute('title');
  }
}

function line(parent: Element, label: string, value: string, host: Host) {
  const row = host.ownerDocument.createElement('div');
  const name = host.ownerDocument.createElement('span');
  name.textContent = `${label}: `;
  const val = host.ownerDocument.createElement(
    rec(host).isolateValues === false ? 'span' : 'bdi',
  );
  if (rec(host).isolateValues !== false)
    val.setAttribute(
      'dir',
      rec(host).valueDirection === 'auto' ? 'auto' : 'ltr',
    );
  val.textContent = value;
  row.append(name, val);
  parent.append(row);
}
function hslText(host: Host, c: Full): string {
  const l = c.v * (1 - c.s / 200);
  const s = l === 0 || l === 100 ? 0 : ((c.v - l) / Math.min(l, 100 - l)) * 100;
  const n = (x: number) => formatNumber(host, x);
  return `${n(c.h)}, ${n(s)}%, ${n(l)}%, ${formatNumber(host, c.a)}`;
}
function rgbParts(host: Host, c: Full): string {
  const m = /\((\d+), (\d+), (\d+)/.exec(serializeColor(c, 'rgb'));
  return [1, 2, 3]
    .map((i) =>
      formatNumber(host, Number(m?.[i] ?? 0), { maximumFractionDigits: 0 }),
    )
    .join(', ');
}
function readout(host: Host, box: Element): void {
  const items = (rec(host).localizedReadout as string[]) ?? [];
  const c = priv(host).color;
  const out = box.querySelector('output')!;
  out.replaceChildren();
  for (const item of items) {
    if (item === 'alpha')
      line(out, getMessage(host, 'ch.a.full'), formatPercent(host, c.a), host);
    else if (item === 'hue')
      line(out, getMessage(host, 'ch.h.full'), formatHue(host, c.h), host);
    else if (item === 'numbers') line(out, 'HSL', hslText(host, c), host);
    else if (item === 'rgb') line(out, 'RGB', rgbParts(host, c), host);
    else if (item === 'value') {
      const f = String(rec(host).readoutFormat ?? 'hex');
      line(
        out,
        f,
        (host as unknown as { formatAs(f: string): string }).formatAs(f),
        host,
      );
    } else if (item === 'name') {
      const text = describeName(host, c);
      if (text) line(out, 'name', text, host);
    } else if (item === 'valuetext') {
      for (const p of ['hue', 'alpha', 'area']) {
        const el = host.shadowRoot!.querySelector(
          `[data-panel="${p}"] [role="slider"]`,
        );
        if (el) line(out, p, el.getAttribute('aria-valuetext') ?? '', host);
      }
    } else if (item === 'loading' && rec(host).localeLoading)
      line(out, 'status', getMessage(host, 'loading'), host);
  }
  const live = Boolean(rec(host).announceNearest);
  setAttr(out, 'aria-live', live ? 'polite' : 'off');
}
function ensure<T extends Element>(
  box: Element,
  selector: string,
  make: () => T,
  want: boolean,
): T | undefined {
  const hit = box.querySelector<T>(selector);
  if (!want) {
    hit?.remove();
    return undefined;
  }
  if (hit) return hit;
  const el = make();
  box.append(el);
  return el;
}
function inputs(host: Host, box: Element): void {
  const doc = host.ownerDocument;
  const r = rec(host);
  const p = priv(host);
  const items = (r.localizedReadout as string[]) ?? [];
  const nameWant = Boolean(r.acceptColorNames);
  const nameInput = ensure(
    box,
    'input[data-i18n-name]',
    () => {
      const el = doc.createElement('input');
      el.dataset.i18nName = '';
      el.setAttribute('autocomplete', 'off');
      el.setAttribute('aria-label', 'Color name');
      const list = doc.createElement('datalist');
      list.id = `${p.panelId}-names`;
      box.append(list);
      const resolve = () => {
        const m = resolveColorName(host, el.value);
        if (!m) return;
        p.setColor(`#${m.hex}`);
        (host as unknown as { event(n: string, d: unknown): void }).event(
          'nameResolve',
          { dictionary: m.dictionary, name: m.name, value: m.canonical },
        );
      };
      el.addEventListener('input', () => {
        const names = rec(host).nameAutocomplete
          ? suggestColorNames(host, el.value)
          : [];
        list.replaceChildren(
          ...names.map((n) => {
            const o = doc.createElement('option');
            o.value = n;
            return o;
          }),
        );
        if (names.includes(el.value)) resolve();
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') resolve();
      });
      return el;
    },
    nameWant,
  );
  if (nameInput) nameInput.setAttribute('list', `${p.panelId}-names`);
  else box.querySelector('datalist')?.remove();
  const alphaIn = ensure(
    box,
    'input[data-i18n-alpha]',
    () => {
      const el = doc.createElement('input');
      el.dataset.i18nAlpha = '';
      el.setAttribute('inputmode', 'decimal');
      const commit = () => {
        const f = parsePercent(host, el.value);
        if (f === undefined || f < 0 || f > 1) {
          (host as unknown as { event(n: string, d: unknown): void }).event(
            'invalidInput',
            { value: el.value, field: 'alpha' },
          );
          el.value = formatPercent(host, p.color.a);
          return;
        }
        p.setColor({ ...p.color, a: f });
      };
      el.addEventListener('change', commit);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') commit();
      });
      return el;
    },
    items.includes('alphaInput'),
  );
  if (alphaIn) {
    setAttr(alphaIn, 'aria-label', getMessage(host, 'ch.a.full'));
    if (host.shadowRoot!.activeElement !== alphaIn)
      alphaIn.value = formatPercent(host, p.color.a);
  }
}

function after(raw: SwatchesHost): void {
  const host = raw as Host;
  const sr = host.shadowRoot;
  if (!sr) return;
  wire(host);
  let style = sr.querySelector('style[data-i18n-style]');
  if (!style) {
    style = host.ownerDocument.createElement('style');
    style.setAttribute('data-i18n-style', '');
    style.textContent = CSS;
    sr.append(style);
  }
  const dir = resolvedDirection(host);
  const prev = dirs.get(host);
  dirs.set(host, dir);
  setAttr(host, 'data-dir', dir);
  if (prev !== undefined && prev !== dir) {
    const detail = { dir, previous: prev };
    host.event('directionChange', detail);
    (rec(host).onDirectionChange as ((d: unknown) => void) | undefined)?.(
      detail,
    );
  }
  const m = [...mirrored(host)].join(' ');
  if (m) setAttr(host, 'data-mirror', m);
  else host.removeAttribute('data-mirror');
  labels(host);
  if (localizing(host)) valueTexts(host);
  tooltips(host);
  const items = (rec(host).localizedReadout as string[]) ?? [];
  const want = items.length > 0 || Boolean(rec(host).acceptColorNames);
  let box = sr.querySelector('[data-i18n]');
  if (!want) {
    box?.remove();
    return;
  }
  if (!box) {
    box = host.ownerDocument.createElement('div');
    box.setAttribute('data-i18n', '');
    box.append(host.ownerDocument.createElement('output'));
    sr.append(box);
  }
  readout(host, box);
  inputs(host, box);
}
features.after.push(after);
