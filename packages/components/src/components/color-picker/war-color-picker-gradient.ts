import { html, nothing, type TemplateResult } from 'lit';
import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import { normalize, serializeColor } from './color.js';
import {
  cloneGradient,
  colorAt,
  fallbackGradient,
  gradientContrast,
  isPolar,
  parseGradient,
  toGradientCSS,
  type WarColorPickerGradient,
  type WarColorPickerGradientType,
} from './gradient.js';
import {
  S,
  activeSlot,
  addStop,
  apply,
  cfg,
  css,
  endGesture,
  expandTwoPosition,
  fullColor,
  live,
  lockedAt,
  makeHardEdge,
  moveStop,
  output,
  pub,
  pushColor,
  rec,
  redo,
  removeStop,
  replace,
  selIndex,
  selStop,
  selectStop,
  setAngle,
  setCenter,
  setGradient,
  setHint,
  setInterpolation,
  setMode,
  setRepeatLength,
  setRepeating,
  setStopColor,
  setStopPosition,
  setType,
  splitStop,
  undo,
  type Slot,
} from './gradient-state.js';

type Full = Required<{ h: number; s: number; v: number; a: number }>;
const TYPES: WarColorPickerGradientType[] = ['linear', 'radial', 'conic'];
const KEYWORDS = [
  'to top',
  'to top right',
  'to right',
  'to bottom right',
  'to bottom',
  'to bottom left',
  'to left',
  'to top left',
];
const WHITE: Full = { h: 0, s: 0, v: 100, a: 1 };
const hex = (c: Full) => serializeColor(c, 'hex');

/* ---------- display text, copy ---------- */
function displayText(host: SwatchesHost): string {
  const st = S(host);
  const main = css(host);
  let text = main;
  if (cfg(host, 'interpolationFallback', false) && st.g.space)
    text = `background: ${toGradientCSS(fallbackGradient(st.g), output(host))};\nbackground: ${main};`;
  else if (cfg(host, 'includeProperty', false)) text = `background: ${main};`;
  return text;
}
async function copyText(host: SwatchesHost): Promise<string> {
  const text = displayText(host);
  const nav = host.ownerDocument.defaultView?.navigator;
  try {
    if (!nav?.clipboard) throw new Error('no clipboard');
    await nav.clipboard.writeText(text);
  } catch {
    const area = host.ownerDocument.createElement('textarea');
    area.value = text;
    host.ownerDocument.body.append(area);
    area.select();
    try {
      host.ownerDocument.execCommand('copy');
    } catch {
      /* nothing else to try */
    }
    area.remove();
  }
  const st = S(host);
  st.copied = true;
  window.clearTimeout(st.timer);
  st.timer = window.setTimeout(() => {
    st.copied = false;
    host.requestUpdate();
  }, 2000);
  host.event('copy', { text });
  live(host, 'Copied');
  return text;
}

/* ---------- slots ---------- */
const slotList = (host: SwatchesHost) => cfg<Slot[]>(host, 'slots', []);
const currentValue = (host: SwatchesHost): string =>
  S(host).mode === 'gradient' ? css(host) : hex(normalize(host.color));
function storeSlot(host: SwatchesHost) {
  const st = S(host);
  const slot = activeSlot(host);
  if (slot) st.slotVals[slot.id] = currentValue(host);
}
function loadSlot(host: SwatchesHost, id: string) {
  const st = S(host);
  const v = st.slotVals[id];
  if (v === undefined) return;
  if (/gradient\(/i.test(v)) {
    const r = parseGradient(v, (t) => fullColor(host, t));
    if (r.ok) {
      st.mode = 'gradient';
      replace(host, r.gradient);
      pushColor(host);
    }
  } else {
    const c = fullColor(host, v);
    st.mode = 'solid';
    if (c) host.color = c;
  }
}
export function setActiveSlot(host: SwatchesHost, id: string): boolean {
  const st = S(host);
  if (!slotList(host).some((s) => s.id === id) || id === activeSlot(host)?.id)
    return false;
  storeSlot(host);
  st.active = id;
  loadSlot(host, id);
  host.event('slotChange', { activeSlot: id });
  host.requestUpdate();
  return true;
}
const slotKind = (v: string | undefined) =>
  v && /gradient\(/i.test(v) ? 'gradient' : 'solid';
const slotAllows = (slot: Slot, kind: string) =>
  !slot.allowedModes || slot.allowedModes.includes(kind as 'solid');
function swapReason(host: SwatchesHost): string | undefined {
  const [a, b] = slotList(host);
  if (!a || !b) return 'Swap needs two slots.';
  storeSlot(host);
  const st = S(host);
  if (
    !slotAllows(b, slotKind(st.slotVals[a.id])) ||
    !slotAllows(a, slotKind(st.slotVals[b.id]))
  )
    return 'Swap unavailable: a gradient cannot move into a solid-only slot.';
  return undefined;
}
export function swapSlots(host: SwatchesHost): boolean {
  if (swapReason(host)) return false;
  const [a, b] = slotList(host) as [Slot, Slot];
  const st = S(host);
  [st.slotVals[a.id], st.slotVals[b.id]] = [
    st.slotVals[b.id]!,
    st.slotVals[a.id]!,
  ];
  loadSlot(host, activeSlot(host)!.id);
  host.event('valueChange', { value: { ...st.slotVals }, format: 'slots' });
  host.requestUpdate();
  return true;
}
const slotValue = (
  host: SwatchesHost,
  id: string | undefined,
): WarColorPickerGradient | Full | undefined => {
  if (!id) return undefined;
  storeSlot(host);
  const v = S(host).slotVals[id];
  if (v === undefined) return undefined;
  if (slotKind(v) === 'gradient') {
    const r = parseGradient(v, (t) => fullColor(host, t));
    return r.ok ? r.gradient : undefined;
  }
  return fullColor(host, v);
};
const TARGET = {
  wcag2: { AA: 4.5, AAA: 7, large: 3 },
  apca: { AA: 75, AAA: 90, large: 60 },
} as const;
export function contrastOf(host: SwatchesHost) {
  const slots = slotList(host);
  const fgId = slots.find((s) => s.id === 'foreground')?.id ?? slots[0]?.id;
  const bgId = slots.find((s) => s.id === 'background')?.id ?? slots[1]?.id;
  const fg = slotValue(host, fgId),
    bg = slotValue(host, bgId);
  if (!fg || !bg) return undefined;
  const algorithm = cfg<'wcag2' | 'apca'>(host, 'contrastAlgorithm', 'wcag2');
  const backdrop = fullColor(host, rec(host).contrastBackdrop) ?? WHITE;
  const r = gradientContrast(fg, bg, algorithm, backdrop);
  const target =
    TARGET[algorithm][
      cfg<'AA' | 'AAA' | 'large'>(host, 'contrastTarget', 'AA')
    ];
  return { ...r, algorithm, target, passes: r.min >= target };
}
const lastContrast = new WeakMap<SwatchesHost, string>();
function contrastBlock(host: SwatchesHost): TemplateResult | typeof nothing {
  if (!cfg(host, 'contrastCheck', false)) return nothing;
  const r = contrastOf(host);
  if (!r) return nothing;
  const unit = r.algorithm === 'apca' ? 'Lc ' : '';
  const text = `${unit}${r.min.toFixed(2)}${r.algorithm === 'apca' ? '' : ':1'}`;
  const st = S(host);
  const key = `${text}|${r.passes}`;
  if (lastContrast.get(host) !== key) {
    lastContrast.set(host, key);
    queueMicrotask(() =>
      host.event('contrastChange', {
        min: r.min,
        max: r.max,
        passes: r.passes,
      }),
    );
    window.clearTimeout(st.timer);
    st.timer = window.setTimeout(() => {
      st.contrastMsg = `Minimum contrast ${text}, ${r.passes ? 'passes' : 'fails'}`;
      host.requestUpdate();
    }, 500);
  }
  return html`<div class="gcontrast" data-contrast data-pass=${r.passes}>
    <span data-min>${text}</span>
    <span data-status>${r.passes ? '✓ Pass' : '✗ Fail'}</span>
    <span class="gsr" role="status" aria-live="polite">${st.contrastMsg}</span>
  </div>`;
}

/* ---------- pointer helpers ---------- */
const track = (host: SwatchesHost) =>
  host.shadowRoot?.querySelector<HTMLElement>('[data-track]') ?? undefined;
function fromPointer(host: SwatchesHost, e: PointerEvent): number {
  const t = track(host);
  const st = S(host);
  if (!t) return 0;
  const r = t.getBoundingClientRect();
  const span = Number(t.dataset.span) || 100;
  if (t.dataset.ring !== undefined) {
    const dx = e.clientX - (r.left + r.width / 2),
      dy = e.clientY - (r.top + r.height / 2);
    const deg = ((Math.atan2(dx, -dy) * 180) / Math.PI + 360) % 360;
    return (deg / 360) * 100;
  }
  const w = r.width || 1;
  void st;
  return Math.min(1, Math.max(0, (e.clientX - r.left) / w)) * span;
}
function beginDrag(
  host: SwatchesHost,
  e: PointerEvent,
  index: number,
  part?: 'start' | 'end',
) {
  if (host.disabled || host.readonly || e.button > 0) return;
  const st = S(host);
  const stop = st.g.stops[index];
  if (!stop) return;
  if (st.sel !== stop.id) selectStop(host, index);
  if (lockedAt(host, index).position)
    return void moveStop(host, index, stop.position);
  const doc = host.ownerDocument;
  const ring = track(host)?.dataset.ring !== undefined;
  st.drag = {
    id: stop.id,
    part,
    pastLen: st.past.length,
    start: { g: cloneGradient(st.g), sel: st.sel },
    ring,
  };
  const el = e.currentTarget as HTMLElement | null;
  el?.setPointerCapture?.(e.pointerId);
  const cleanup = () => {
    doc.removeEventListener('pointermove', move);
    doc.removeEventListener('pointerup', up);
    doc.removeEventListener('keydown', key);
  };
  const move = (ev: PointerEvent) => {
    const drag = st.drag;
    if (!drag) return;
    const t = track(host);
    if (t && cfg(host, 'removeOnDragOut', false) && !drag.ring) {
      const r = t.getBoundingClientRect();
      st.removing = ev.clientY < r.top - 40 || ev.clientY > r.bottom + 40;
      host.requestUpdate();
      if (st.removing) return;
    }
    const i = st.g.stops.findIndex((s) => s.id === drag.id);
    moveStop(host, i, fromPointer(host, ev), {
      part: drag.part,
      key: `drag:${drag.id}`,
    });
  };
  const up = () => {
    const drag = st.drag;
    cleanup();
    st.drag = undefined;
    endGesture(host);
    if (!drag) return;
    const i = st.g.stops.findIndex((s) => s.id === drag.id);
    if (st.removing) {
      st.removing = false;
      removeStop(host, i);
      return;
    }
    host.event('stopMoveEnd', { index: i, position: st.g.stops[i]?.position });
    host.requestUpdate();
  };
  const key = (ev: KeyboardEvent) => {
    if (ev.key !== 'Escape' || !st.drag) return;
    const d = st.drag;
    cleanup();
    st.drag = undefined;
    st.removing = false;
    st.past.length = d.pastLen;
    endGesture(host);
    replace(host, d.start.g);
    st.sel = d.start.sel;
    host.requestUpdate();
  };
  doc.addEventListener('pointermove', move);
  doc.addEventListener('pointerup', up);
  doc.addEventListener('keydown', key);
}
function handleKey(
  host: SwatchesHost,
  e: KeyboardEvent,
  index: number,
  part?: 'start' | 'end',
) {
  if (host.disabled || host.readonly) return;
  const st = S(host);
  const s = st.g.stops[index]!;
  const cur = part === 'end' ? (s.end ?? s.position) : s.position;
  const step = e.shiftKey ? 10 : 1;
  const stops = st.g.stops;
  let handled = true;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowDown')
    moveStop(host, index, cur - step, { part, key: `key:${s.id}` });
  else if (e.key === 'ArrowRight' || e.key === 'ArrowUp')
    moveStop(host, index, cur + step, { part, key: `key:${s.id}` });
  else if (e.key === 'Home') moveStop(host, index, 0, { part });
  else if (e.key === 'End')
    moveStop(host, index, st.g.unit === 'px' ? cur : 100, { part });
  else if (e.key === 'Delete' || e.key === 'Backspace') removeStop(host, index);
  else if (e.key === 'Enter')
    host.shadowRoot
      ?.querySelector<HTMLElement>('[data-panel="area"] .area')
      ?.focus();
  else if (e.key === 'Tab' || e.key === 'Escape') handled = false;
  else handled = false;
  if (handled) e.preventDefault();
  void stops;
  endGesture(host);
}
function trackClick(host: SwatchesHost, e: MouseEvent) {
  if (host.disabled || host.readonly) return;
  if (
    (e.target as HTMLElement).closest('[data-stop-handle],[data-hint-handle]')
  )
    return;
  const t = track(host);
  if (!t) return;
  const r = t.getBoundingClientRect();
  const span = Number(t.dataset.span) || 100;
  addStop(
    host,
    Math.min(1, Math.max(0, (e.clientX - r.left) / (r.width || 1))) * span,
  );
}

/* ---------- dials ---------- */
function dial(
  host: SwatchesHost,
  label: string,
  value: number,
  kind: 'angle' | 'from',
) {
  const set = (deg: number, shift = false) => {
    const snap = shift ? 15 : cfg(host, 'angleSnap', 0);
    setAngle(host, snap > 0 ? Math.round(deg / snap) * snap : deg);
  };
  const onDown = (e: PointerEvent) => {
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
  };
  const onKey = (e: KeyboardEvent) => {
    const d =
      e.key === 'ArrowRight' || e.key === 'ArrowUp'
        ? 1
        : e.key === 'ArrowLeft' || e.key === 'ArrowDown'
          ? -1
          : e.key === 'PageUp'
            ? 15
            : e.key === 'PageDown'
              ? -15
              : 0;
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
const selectEl = (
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
const numberField = (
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

/* ---------- render ---------- */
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
const STYLE = html`<style>
  .gradient {
    display: grid;
    gap: 8px;
  }
  .gradient button,
  .gradient select,
  .gradient input {
    font: inherit;
  }
  .gseg {
    display: flex;
    gap: 4px;
  }
  .gpreview {
    position: relative;
    min-block-size: 48px;
    border: 1px solid;
  }
  .gpreview[data-size='small'] {
    min-block-size: 32px;
  }
  .gpreview[data-size='large'] {
    min-block-size: 96px;
  }
  .gtrack {
    position: relative;
    block-size: 24px;
    margin-inline: 8px;
    cursor: copy;
  }
  .gtrack[data-ring] {
    inline-size: 96px;
    block-size: 96px;
    border-radius: 50%;
    margin: 12px auto;
  }
  .ghandle,
  .ghint {
    position: absolute;
    inset-block-start: 50%;
    inset-inline-start: var(--p);
    inline-size: 16px;
    block-size: 16px;
    padding: 0;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    border: 2px solid;
  }
  .ghint {
    border-radius: 2px;
    transform: translate(-50%, -50%) rotate(45deg);
    inline-size: 10px;
    block-size: 10px;
  }
  .ghandle[aria-selected='true'] {
    outline: 2px solid;
    outline-offset: 2px;
  }
  .ghandle[data-removing] {
    opacity: 0.4;
  }
  [data-ring] .ghandle {
    inset-block-start: 50%;
    inset-inline-start: 50%;
    transform: translate(-50%, -50%) rotate(var(--a)) translateY(-48px);
  }
  .gbar {
    position: absolute;
    inset-block: 8px;
    inset-inline-start: var(--p);
    inline-size: var(--w);
    border: 1px solid;
  }
  .gdial {
    inline-size: 32px;
    block-size: 32px;
    border-radius: 50%;
    border: 2px solid;
    position: relative;
    touch-action: none;
  }
  .gdial::after {
    content: '';
    position: absolute;
    inset-inline-start: 50%;
    inset-block-start: 2px;
    inline-size: 0;
    block-size: 12px;
    border-inline-start: 2px solid;
    transform-origin: 50% 14px;
    transform: translateX(-50%) rotate(var(--r));
  }
  .gcenter {
    position: absolute;
    inset-inline-start: var(--cx);
    inset-block-start: var(--cy);
    inline-size: 14px;
    block-size: 14px;
    padding: 0;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    border: 2px solid;
  }
  .gangle,
  .grow {
    display: flex;
    gap: 8px;
    align-items: center;
    flex-wrap: wrap;
  }
  .gout {
    margin: 0;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
  }
  .gsr {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
  .gerr {
    margin: 0;
  }
  .gmarker {
    position: absolute;
    inset-inline-start: var(--p);
    inset-block: -6px;
    inline-size: 0;
    border-inline-start: 2px solid;
  }
  .gsample {
    display: inline-block;
    padding: 4px 12px;
    border: 1px solid;
  }
</style>`;
function modeToggle(host: SwatchesHost): TemplateResult | typeof nothing {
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
function typeToggle(host: SwatchesHost) {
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
function handles(host: SwatchesHost, span: number, ring: boolean) {
  const st = S(host);
  const g = st.g;
  const total = g.stops.length;
  const frac = (n: number) => (n / span) * 100;
  const out: TemplateResult[] = [];
  g.stops.forEach((s, i) => {
    const lock = lockedAt(host, i);
    const selected = s.id === st.sel;
    const two = s.end !== undefined && s.end !== s.position;
    const one = (part: 'start' | 'end' | undefined, n: number) =>
      html`<button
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
      const from = s.end ?? s.position;
      const h = g.hints[i] ?? (from + next.position) / 2;
      out.push(
        html`<button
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
        ></button>`,
      );
    }
  });
  void total;
  return out;
}
function editor(host: SwatchesHost): TemplateResult {
  const st = S(host);
  const g = st.g;
  const idx = selIndex(st);
  const stop = selStop(st);
  const ring =
    g.type === 'conic' &&
    cfg<string>(host, 'conicTrackStyle', 'linear') === 'ring';
  const span =
    g.unit === 'px'
      ? Math.max(100, ...g.stops.map((s) => s.end ?? s.position))
      : 100;
  const lock = lockedAt(host, idx);
  const min = cfg(host, 'minStops', 2);
  const atMin = g.stops.length <= min;
  const unit = cfg<'%' | 'px'>(host, 'positionUnit', '%');
  const prec = cfg(host, 'positionPrecision', 1);
  const length = cfg(host, 'gradientLength', 100);
  const shown =
    g.unit === '%' && unit === 'px'
      ? (stop.position / 100) * length
      : stop.position;
  const worst =
    cfg(host, 'showWorstCase', true) && cfg(host, 'contrastCheck', false)
      ? contrastOf(host)
      : undefined;
  const radial = g.type === 'radial';
  const conic = g.type === 'conic';
  return html`
    ${typeToggle(host)}
    ${
      cfg(host, 'showPreview', true)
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
                    @keydown=${(e: KeyboardEvent) => {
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
                    }}
                    @pointerdown=${(e: PointerEvent) => {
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
                    }}
                  ></button>`
                : nothing
            }
          </div>`
        : nothing
    }
    <div
      class="gtrack"
      data-track
      data-span=${span}
      data-ring=${ring ? '' : nothing}
      data-css=${`linear-gradient(90deg, ${g.stops.map((s) => `${hex(s.color)} ${(s.position / span) * 100}%`).join(', ')})`}
      @click=${(e: MouseEvent) => trackClick(host, e)}
    >
      ${handles(host, span, ring)}
      ${worst ? html`<span class="gmarker" data-marker data-pos=${worst.at * 100}></span>` : nothing}
    </div>
    <div class="grow" data-stop-controls>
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
      ${
        cfg(host, 'showLocks', false) || cfg(host, 'lockEndpoints', false)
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
          : nothing
      }
      ${cfg(host, 'showHardEdge', false) ? html`<button type="button" data-hard-edge @click=${() => makeHardEdge(host)}>Make hard edge</button>` : nothing}
    </div>
    <div class="grow" data-params>
      ${
        g.type === 'linear'
          ? html`${dial(host, 'Angle', g.angle, 'angle')}
              <span class="gseg" data-presets>
                ${KEYWORDS.map(
                  (k) =>
                    html`<button
                      type="button"
                      data-keyword=${k}
                      @click=${() => {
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
                      }}
                    >
                      ${k}
                    </button>`,
                )}
              </span>`
          : nothing
      }
      ${
        radial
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
          : nothing
      }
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
      <label class="gfield"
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
      }
    </div>
    ${
      cfg(host, 'showInterpolation', false)
        ? html`<div class="grow" data-interpolation>
            ${selectEl(host, 'Interpolation space', g.space ?? '', ['', 'srgb', 'srgb-linear', 'oklab', 'oklch', 'lab', 'lch', 'hsl'], (v) => setInterpolation(host, v, v && isPolar(v) ? undefined : ''), 'space')}
            ${isPolar(g.space) ? selectEl(host, 'Hue interpolation', g.hue ?? 'shorter', ['shorter', 'longer', 'increasing', 'decreasing'], (v) => setInterpolation(host, undefined, v), 'hue') : nothing}
            <span class="ghelp"
              >Perceptual spaces such as oklch keep mid-tones vivid instead of
              dull ones.</span
            >
          </div>`
        : nothing
    }
    ${
      cfg(host, 'showOutput', true)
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
        : nothing
    }
    ${
      cfg(host, 'showPaste', false)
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
        : nothing
    }
    ${
      cfg(host, 'showHistory', false) ||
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
        : nothing
    }
    ${contrastBlock(host)}
    ${
      cfg(host, 'showOrderList', false)
        ? html`<ol data-order>
            ${g.stops.map((s) => html`<li data-order-item>${hex(s.color)} ${s.position}${g.unit}</li>`)}
          </ol>`
        : nothing
    }
  `;
}
function slotsBar(host: SwatchesHost) {
  const slots = slotList(host);
  if (!slots.length) return nothing;
  const active = activeSlot(host)!;
  const reason = swapReason(host);
  return html`<div class="grow" data-slots>
    <div class="gseg" role="tablist" aria-label="Color slots">
      ${slots.map(
        (s) =>
          html`<button
            type="button"
            role="tab"
            data-slot=${s.id}
            aria-selected=${String(s.id === active.id)}
            tabindex=${s.id === active.id ? 0 : -1}
            @click=${() => setActiveSlot(host, s.id)}
          >
            ${s.label ?? s.id}
          </button>`,
      )}
    </div>
    ${
      cfg(host, 'showSwap', true) && slots.length > 1
        ? html`<button
              type="button"
              data-swap
              aria-label=${`Swap ${slots[0]!.label ?? slots[0]!.id} and ${slots[1]!.label ?? slots[1]!.id}`.toLowerCase()}
              aria-disabled=${String(Boolean(reason))}
              @click=${() => swapSlots(host)}
            >
              Swap
            </button>
            <span data-swap-reason>${reason ?? ''}</span>`
        : nothing
    }
    ${cfg(host, 'showSample', true) && slots.length > 1 ? html`<span class="gsample" data-sample>Aa</span>` : nothing}
  </div>`;
}
function render(host: SwatchesHost): TemplateResult | undefined {
  const st = S(host);
  if (!st.slotInit && slotList(host).length) initSlots(host);
  const hasToggle =
    cfg<string[] | undefined>(host, 'allowedModes', undefined) !== undefined ||
    slotList(host).length > 0;
  if (st.mode === 'solid' && !hasToggle) return undefined;
  const slot = slotList(host).length
    ? html`<div role="tabpanel" data-slot-panel>
        ${st.mode === 'gradient' ? editor(host) : nothing}
      </div>`
    : st.mode === 'gradient'
      ? editor(host)
      : nothing;
  return html`<section
    data-panel="gradient"
    aria-label="Gradient"
    class="gradient"
    @keydown=${(e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        !(e.ctrlKey || e.metaKey) ||
        /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
      )
        return;
      const k = e.key.toLowerCase();
      if (k === 'z' && !e.shiftKey) {
        e.preventDefault();
        undo(host);
      } else if ((k === 'z' && e.shiftKey) || k === 'y') {
        e.preventDefault();
        redo(host);
      }
    }}
  >
    ${STYLE}${modeToggle(host)}${slotsBar(host)}${slot}${contrastBlock(host)}
    <span class="gsr" role="status" aria-live="polite" data-live
      >${st.msg}</span
    >
  </section>`;
}
function initSlots(host: SwatchesHost) {
  const st = S(host);
  st.slotInit = true;
  const slots = slotList(host) as (Slot & { value?: string })[];
  for (const s of slots) if (s.value !== undefined) st.slotVals[s.id] = s.value;
  const id = (rec(host).activeSlot as string | undefined) ?? slots[0]?.id;
  if (id) {
    st.active = id;
    loadSlot(host, id);
  }
}

/* ---------- after-update work ---------- */
function after(host: SwatchesHost): void {
  const st = S(host);
  if (!st.wired) {
    st.wired = true;
    host.addEventListener('valueInput', () => {
      if (st.mode !== 'gradient' || st.syncing) return;
      const i = selIndex(st);
      const c = normalize(host.color);
      const cur = st.g.stops[i]!.color;
      if (c.h === cur.h && c.s === cur.s && c.v === cur.v && c.a === cur.a)
        return;
      if (lockedAt(host, i).color) {
        pushColor(host);
        host.event('stopLockedAttempt', { index: i, action: 'color' });
        return;
      }
      void rec(host);
      const g = cloneGradient(st.g);
      g.stops[i]!.color = c;
      if (
        apply(host, g, 'change color', {
          key: `color:${st.sel}`,
          silent: false,
        })
      )
        host.event('stopColorChange', { index: i, color: { ...c } });
    });
  }
  const raw = rec(host).value ?? rec(host).defaultValue;
  const text = typeof raw === 'string' ? raw : undefined;
  const source = rec(host).value !== undefined ? 'value' : 'default';
  const marker = `${source}:${text}`;
  if (text && /gradient\(/i.test(text) && st.lastValue !== marker) {
    st.lastValue = marker;
    if (setGradient(host, text)) st.mode = 'gradient';
  }
  const root = host.shadowRoot;
  if (!root) return;
  for (const el of root.querySelectorAll<HTMLElement>(
    '[data-preview],[data-track]',
  )) {
    const v = el.dataset.css;
    if (v) el.style.background = v;
  }
  for (const el of root.querySelectorAll<HTMLElement>('[data-pos]')) {
    const p = Number(el.dataset.pos);
    el.style.setProperty('--p', `${p}%`);
    if (el.dataset.w) el.style.setProperty('--w', `${el.dataset.w}%`);
    if (el.dataset.anglePos)
      el.style.setProperty('--a', `${el.dataset.anglePos}deg`);
  }
  for (const el of root.querySelectorAll<HTMLElement>('[data-rot]'))
    el.style.setProperty('--r', `${el.dataset.rot}deg`);
  for (const el of root.querySelectorAll<HTMLElement>('[data-center]')) {
    el.style.setProperty('--cx', `${el.dataset.cx}%`);
    el.style.setProperty('--cy', `${el.dataset.cy}%`);
  }
  const sample = root.querySelector<HTMLElement>('[data-sample]');
  if (sample) {
    const slots = slotList(host);
    const fg = slots.find((s) => s.id === 'foreground') ?? slots[0],
      bg = slots.find((s) => s.id === 'background') ?? slots[1];
    storeSlot(host);
    if (bg) sample.style.background = st.slotVals[bg.id] ?? '';
    if (fg) sample.style.color = st.slotVals[fg.id] ?? '';
  }
  if (st.refocus) {
    const el = root.querySelector<HTMLElement>(
      `[data-type="${st.refocus.replace('type-', '')}"]`,
    );
    st.refocus = undefined;
    if (el && !root.activeElement) el.focus();
  }
}

/* ---------- registration ---------- */
const CFG: [string, unknown][] = [
  ['allowedModes', undefined],
  ['allowedGradientTypes', undefined],
  ['maxStops', 10],
  ['minStops', 2],
  ['removeOnDragOut', false],
  ['snapStep', 0],
  ['positionUnit', '%'],
  ['positionPrecision', 1],
  ['angleKeywords', false],
  ['angleSnap', 0],
  ['conicTrackStyle', 'linear'],
  ['stopPositionUnit', '%'],
  ['outputColorFormat', 'hex'],
  ['outputPrecision', 2],
  ['outputMinimal', false],
  ['includeProperty', false],
  ['allowTwoPositionStops', true],
  ['showHints', false],
  ['interpolationFallback', false],
  ['lockEndpoints', false],
  ['historyLimit', 100],
  ['controlled', false],
  ['gradientLength', 100],
  ['showPreview', true],
  ['previewSize', 'medium'],
  ['slots', undefined],
  ['contrastCheck', false],
  ['contrastAlgorithm', 'wcag2'],
  ['contrastTarget', 'AA'],
  ['showOutput', true],
  ['showPaste', false],
  ['showHistory', false],
  ['showOrderList', false],
  ['showLocks', false],
  ['showHardEdge', false],
  ['showInterpolation', false],
  ['showSwap', true],
  ['showSample', true],
  ['showCenter', true],
  ['showWorstCase', true],
  ['repeatUnit', 'px'],
];
const proto = WarColorPicker.prototype as unknown as SwatchesHost;
const define = (
  name: string,
  get: (h: SwatchesHost) => unknown,
  set?: (h: SwatchesHost, v: never) => void,
) =>
  Object.defineProperty(proto, name, {
    configurable: true,
    get(this: SwatchesHost) {
      return get(this);
    },
    set(this: SwatchesHost, v: never) {
      set?.(this, v);
      this.requestUpdate();
    },
  });
for (const [name, fallback] of CFG)
  define(
    name,
    (h) => S(h).cfg[name] ?? fallback,
    (h, v) => {
      S(h).cfg[name] = v;
      if (name === 'allowTwoPositionStops' && v === false) expandTwoPosition(h);
    },
  );
const quiet = (h: SwatchesHost, fn: (g: WarColorPickerGradient) => void) => {
  const g = cloneGradient(S(h).g);
  fn(g);
  replace(h, g);
};
define(
  'mode',
  (h) => S(h).mode,
  (h, v: 'solid' | 'gradient') => void setMode(h, v),
);
define(
  'gradientType',
  (h) => S(h).g.type,
  (h, v: WarColorPickerGradientType) =>
    quiet(h, (g) => {
      g.type = v;
    }),
);
define(
  'angle',
  (h) => S(h).g.angle,
  (h, v: number) =>
    quiet(h, (g) => {
      g.angle = ((v % 360) + 360) % 360;
    }),
);
define(
  'fromAngle',
  (h) => S(h).g.fromAngle,
  (h, v: number) =>
    quiet(h, (g) => {
      g.fromAngle = ((v % 360) + 360) % 360;
    }),
);
define(
  'radialShape',
  (h) => S(h).g.shape,
  (h, v: 'circle' | 'ellipse') =>
    quiet(h, (g) => {
      g.shape = v;
    }),
);
define(
  'radialSize',
  (h) => S(h).g.size,
  (h, v: string) =>
    quiet(h, (g) => {
      g.size = v;
    }),
);
define(
  'center',
  (h) => ({ ...S(h).g.center }),
  (h, v: { x: number; y: number }) =>
    quiet(h, (g) => {
      g.center = {
        x: Math.min(100, Math.max(0, v.x)),
        y: Math.min(100, Math.max(0, v.y)),
      };
    }),
);
define(
  'repeating',
  (h) => S(h).g.repeating,
  (h, v: boolean) =>
    quiet(h, (g) => {
      g.repeating = Boolean(v);
    }),
);
define(
  'interpolationSpace',
  (h) => S(h).g.space,
  (h, v: string | undefined) =>
    quiet(h, (g) => {
      if (v) g.space = v as 'oklch';
      else delete g.space;
    }),
);
define(
  'hueInterpolation',
  (h) => S(h).g.hue,
  (h, v: string | undefined) =>
    quiet(h, (g) => {
      if (v) g.hue = v as 'longer';
      else delete g.hue;
    }),
);
define(
  'selectedStopIndex',
  (h) => selIndex(S(h)),
  (h, v: number) => selectStop(h, v),
);
define(
  'hints',
  (h) => [...S(h).g.hints],
  (h, v: (number | undefined)[]) =>
    quiet(h, (g) => {
      g.hints = g.stops.slice(1).map((_, i) => v[i]);
    }),
);
define(
  'stops',
  (h) => S(h).g.stops.map(pub),
  (
    h,
    v: {
      color: string | Full;
      position: number;
      end?: number;
      locked?: boolean;
      lockPosition?: boolean;
    }[],
  ) => {
    const list = v
      .map((s) => ({ ...s, color: fullColor(h, s.color) }))
      .filter((s) => s.color);
    if (list.length < 2 && list.length !== v.length) return;
    quiet(h, (g) => {
      g.stops = list.map((s) => ({
        id: Math.random() * 1e9 + 1,
        color: s.color!,
        position: s.position,
        ...(s.end !== undefined ? { end: s.end } : {}),
        ...(s.locked ? { locked: true } : {}),
        ...(s.lockPosition ? { lockPosition: true } : {}),
      }));
      g.hints = g.stops.slice(1).map(() => undefined);
    });
  },
);
define(
  'gradient',
  (h) => cloneGradient(S(h).g),
  (h, v: WarColorPickerGradient | string) => void setGradient(h, v),
);
define(
  'activeSlot',
  (h) => activeSlot(h)?.id,
  (h, v: string) => {
    rec(h)._activeSlot = v;
    if (S(h).slotInit) setActiveSlot(h, v);
    else S(h).active = v;
  },
);
define('slotValues', (h) => {
  storeSlot(h);
  return { ...S(h).slotVals };
});
Object.defineProperties(proto, {
  setMode: {
    value(this: SwatchesHost, m: 'solid' | 'gradient') {
      return setMode(this, m);
    },
  },
  addStop: {
    value(this: SwatchesHost, position?: number, color?: unknown) {
      return addStop(this, position, color);
    },
  },
  removeStop: {
    value(this: SwatchesHost, index?: number) {
      return removeStop(this, index);
    },
  },
  selectStop: {
    value(this: SwatchesHost, index: number) {
      selectStop(this, index);
    },
  },
  moveStop: {
    value(this: SwatchesHost, index: number, position: number) {
      return moveStop(this, index, position);
    },
  },
  splitStop: {
    value(this: SwatchesHost, index?: number) {
      return splitStop(this, index);
    },
  },
  makeHardEdge: {
    value(this: SwatchesHost, index?: number) {
      return makeHardEdge(this, index);
    },
  },
  setStopColor: {
    value(
      this: SwatchesHost,
      index: number,
      color: unknown,
      options?: { force?: boolean },
    ) {
      return setStopColor(this, index, color, options?.force);
    },
  },
  toCSS: {
    value(this: SwatchesHost, options?: { property?: boolean }) {
      return options?.property
        ? `background: ${css(this)};`
        : displayText(this);
    },
  },
  parseGradient: {
    value(this: SwatchesHost, text: string) {
      return parseGradient(text, (t) => fullColor(this, t));
    },
  },
  setGradient: {
    value(this: SwatchesHost, input: string | WarColorPickerGradient) {
      return setGradient(this, input, { history: true });
    },
  },
  copyGradient: {
    value(this: SwatchesHost) {
      return copyText(this);
    },
  },
  swapSlots: {
    value(this: SwatchesHost) {
      return swapSlots(this);
    },
  },
  setActiveSlot: {
    value(this: SwatchesHost, id: string) {
      return setActiveSlot(this, id);
    },
  },
  undo: {
    value(this: SwatchesHost) {
      return undo(this);
    },
  },
  redo: {
    value(this: SwatchesHost) {
      return redo(this);
    },
  },
  getContrast: {
    value(this: SwatchesHost) {
      return contrastOf(this);
    },
  },
  setHint: {
    value(this: SwatchesHost, index: number, position?: number) {
      setHint(this, index, position);
    },
  },
  colorAtPosition: {
    value(this: SwatchesHost, position: number) {
      return hex(colorAt(S(this).g, position));
    },
  },
});

features.gradient = { render };
features.after.push(after);
