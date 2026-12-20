import type { SwatchesHost } from './features.js';
import { nothing, html, type TemplateResult } from 'lit';
import { activeSlot, cfg, S, undo, redo, type Slot, rec, selIndex, lockedAt, pushColor, apply, setGradient } from './gradient-state.js';
import { normalize } from './color.js';
import { cloneGradient } from './gradient.js';
import { slotList, swapReason, setActiveSlot, swapSlots, loadSlot, storeSlot } from './war-color-picker-gradient-slots.js';
import { editor } from './war-color-picker-gradient-editor.js';
import { STYLE } from './war-color-picker-gradient-styles.js';
import { modeToggle } from './war-color-picker-gradient-handles.js';
import { contrastBlock } from './war-color-picker-gradient-contrast.js';
import type { GradientState } from './war-color-picker-gradient-drag.js';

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

export function render(host: SwatchesHost): TemplateResult | undefined {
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
/** Copies the picker colour into the selected stop when the value input changes. */
function syncStopColor(host: SwatchesHost, st: GradientState): void {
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
}


/** Copies the data-* gradient values into inline styles and custom properties. */
function paintGradientVars(root: ShadowRoot): void {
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
}


export function after(host: SwatchesHost): void {
  const st = S(host);
  if (!st.wired) {
    st.wired = true;
    host.addEventListener('valueInput', () => syncStopColor(host, st));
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
  paintGradientVars(root);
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
