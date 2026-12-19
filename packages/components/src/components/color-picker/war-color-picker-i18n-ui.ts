import { rec, str, getMessage, formatNumber, formatPercent, formatHue, resolvedDirection } from './war-color-picker-i18n.js';
import { alphaText, message } from './war-color-picker-a11y.js';
import { parseColor, normalize, serializeColor } from './color.js';
import { describeName } from './war-color-picker-i18n-names.js';
import { type SwatchesHost, features } from './features.js';
import { type Host, localizing, setAttr, setText, priv, type Full } from './war-color-picker-i18n-ui-internals.js';
import { wire, CSS, dirs, mirrored } from './war-color-picker-i18n-ui-mirror.js';
import { inputs } from './war-color-picker-i18n-ui-inputs.js';

function labels(host: Host): void {
  const sr = host.shadowRoot!;
  if (!localizing(host)) return;
  const r = rec(host);
  const style = str(r.channelLabelStyle, 'short');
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
      const f = str(rec(host).readoutFormat, 'hex');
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

