import type { SwatchesHost } from './features.js';
import { rec } from './war-color-picker-a11y-ui-internals.js';
import { label } from './war-color-picker-a11y-ui.js';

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

/** Creates one press-and-hold step button for a slider section. */
function createStepButton(
  host: SwatchesHost,
  section: HTMLElement,
  dir: number,
): HTMLButtonElement {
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
  return b;
}


export function stepButtons(host: SwatchesHost): void {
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
        bar.append(createStepButton(host, section, dir));
      }
      section.append(bar);
    }
    const [less, more] = bar.querySelectorAll('button');
    less!.setAttribute('aria-label', labels[0]);
    more!.setAttribute('aria-label', labels[1]);
  }
}

const pointerWired = new WeakSet<object>();

export function wirePointer(host: SwatchesHost): void {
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


export /* ---- swatch grid semantics (COLO-A08-F18) ---- */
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

export function wireSwatches(host: SwatchesHost): void {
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
