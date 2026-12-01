/** Small DOM helpers shared by the WarDockManager live examples. */
import type { SplitSizing } from '@warlockcode/warui-core';

export function button(
  doc: Document,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const el = doc.createElement('button');
  el.type = 'button';
  el.textContent = label;
  el.addEventListener('click', onClick);
  return el;
}

export function toggle(
  doc: Document,
  label: string,
  checked: boolean,
  onChange: (checked: boolean) => void,
): HTMLLabelElement {
  const wrapper = doc.createElement('label');
  const input = doc.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => onChange(input.checked));
  wrapper.append(input, ` ${label}`);
  return wrapper;
}

export function select(
  doc: Document,
  label: string,
  options: readonly { value: string; label: string }[],
  onChange: (value: string) => void,
  selected?: string,
): HTMLLabelElement {
  const wrapper = doc.createElement('label');
  const el = doc.createElement('select');
  for (const option of options) {
    const item = doc.createElement('option');
    item.value = option.value;
    item.textContent = option.label;
    el.append(item);
  }
  if (selected !== undefined) el.value = selected;
  el.addEventListener('change', () => onChange(el.value));
  wrapper.append(`${label} `, el);
  return wrapper;
}

export function slider(
  doc: Document,
  label: string,
  min: number,
  max: number,
  value: number,
  onChange: (value: number) => void,
): HTMLLabelElement {
  const wrapper = doc.createElement('label');
  const input = doc.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.value = String(value);
  const out = doc.createElement('output');
  out.textContent = String(value);
  input.addEventListener('input', () => {
    out.textContent = input.value;
    onChange(Number(input.value));
  });
  wrapper.append(`${label} `, input, ' ', out);
  return wrapper;
}

export interface Field {
  label: HTMLLabelElement;
  input: HTMLInputElement;
}

function field(
  doc: Document,
  label: string,
  type: 'number' | 'text',
  value: string,
  onChange: (value: string) => void,
): Field {
  const wrapper = doc.createElement('label');
  const input = doc.createElement('input');
  input.type = type;
  input.value = value;
  input.addEventListener('input', () => onChange(input.value));
  wrapper.append(`${label} `, input);
  return { label: wrapper, input };
}

export function numberInput(
  doc: Document,
  label: string,
  value: number,
  onChange: (value: number) => void,
): Field {
  return field(doc, label, 'number', String(value), (v) => onChange(Number(v)));
}

export function textInput(
  doc: Document,
  label: string,
  value: string,
  onChange: (value: string) => void,
): Field {
  return field(doc, label, 'text', value, onChange);
}

export interface SplitView {
  element: HTMLElement;
  /** Shade the reachable range of every splitter below the split. */
  showConstraints: boolean;
  refresh(): void;
}

/**
 * Draws a horizontal split from a SplitSizing model. Splitters can be
 * dragged with a pointer or moved with Arrow, Home and End keys.
 * `onUserResize` runs after every user-driven change.
 */
export function splitView(
  doc: Document,
  sizing: SplitSizing,
  labels: readonly string[],
  onUserResize: () => void,
): SplitView {
  const element = doc.createElement('div');
  const view: SplitView = { element, showConstraints: false, refresh: () => draw() };

  const moved = (index: number, size: number): void => {
    if (sizing.dragSplitter(index, size)) {
      draw();
      onUserResize();
    }
  };

  const startDrag = (index: number, event: PointerEvent): void => {
    event.preventDefault();
    const startX = event.clientX;
    const startSize = sizing.getSizes().panes[index]?.size ?? 0;
    const move = (e: PointerEvent): void => moved(index, startSize + e.clientX - startX);
    const stop = (): void => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', stop);
    };
    doc.addEventListener('pointermove', move);
    doc.addEventListener('pointerup', stop);
  };

  const onKey = (index: number, event: KeyboardEvent): void => {
    const sizes = sizing.getSizes();
    const size = sizes.panes[index]?.size ?? 0;
    const target =
      event.key === 'ArrowLeft'
        ? size - 10
        : event.key === 'ArrowRight'
          ? size + 10
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? sizes.container
              : undefined;
    if (target === undefined) return;
    event.preventDefault();
    moved(index, target);
  };

  const draw = (): void => {
    const { panes, container, splitterSize, overflowMode } = sizing.getSizes();
    const focused = (doc.activeElement as HTMLElement | null)?.dataset.splitter;
    const row = doc.createElement('div');
    row.style.cssText = `display:flex;inline-size:${container}px;block-size:7rem;overflow-x:${
      overflowMode === 'clip' ? 'hidden' : 'auto'
    };border:1px solid currentColor`;
    const overlay = doc.createElement('div');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.style.cssText = `position:relative;inline-size:${container}px;block-size:0.75rem`;

    let offset = 0;
    panes.forEach((pane, index) => {
      const start = offset;
      const name = labels[index] ?? `Pane ${index + 1}`;
      const el = doc.createElement('div');
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', name);
      el.style.cssText = `flex:none;inline-size:${pane.size}px;box-sizing:border-box;overflow:hidden;padding:0.25rem`;
      const value = Math.round(pane.configured.value * 100) / 100;
      el.textContent = `${name}: ${pane.size}px (${value}${
        pane.configured.unit === 'weight' ? '' : pane.configured.unit
      })`;
      row.append(el);
      offset += pane.size + splitterSize;

      const state = sizing.getSplitterState(index);
      if (!state) return;
      const bar = doc.createElement('div');
      bar.setAttribute('role', 'separator');
      bar.setAttribute('aria-orientation', 'vertical');
      bar.setAttribute('aria-label', `Resize ${name}`);
      bar.setAttribute('aria-valuenow', String(state.valueNow));
      bar.setAttribute('aria-valuemin', String(state.valueMin));
      bar.setAttribute('aria-valuemax', String(state.valueMax));
      bar.setAttribute('aria-valuetext', state.valueText);
      bar.tabIndex = 0;
      bar.dataset.splitter = String(index);
      bar.style.cssText = `flex:none;inline-size:${splitterSize}px;cursor:col-resize;background:currentColor;opacity:0.4;touch-action:none`;
      bar.addEventListener('pointerdown', (e) => startDrag(index, e));
      bar.addEventListener('keydown', (e) => onKey(index, e));
      row.append(bar);

      const strip = doc.createElement('div');
      strip.dataset.constraint = String(index);
      strip.title = `Allowed: ${state.rangeMin}-${state.rangeMax}px`;
      strip.style.cssText = `position:absolute;inset-block:0;inset-inline-start:${
        start + state.rangeMin
      }px;inline-size:${state.rangeMax - state.rangeMin}px;background:currentColor;opacity:0.3`;
      overlay.append(strip);
    });

    element.replaceChildren(row, ...(view.showConstraints ? [overlay] : []));
    if (focused !== undefined) {
      element.querySelector<HTMLElement>(`[data-splitter="${focused}"]`)?.focus();
    }
  };

  draw();
  return view;
}