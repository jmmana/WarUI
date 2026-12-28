/** The form controls and drawings the resize examples share. */
import type { WarDockManager } from '@warlockcode/warui';

type Maker = (
  tag: string,
  text?: string,
  attributes?: Record<string, string>,
) => HTMLElement;

/** What a control needs of an example. */
export interface Panel {
  stage: HTMLElement;
  el: Maker;
}

function addLabelled<T extends HTMLElement>(
  { stage, el }: Panel,
  label: string,
  control: T,
): T {
  const wrapper = el('label', `${label} `);
  wrapper.append(control);
  stage.append(wrapper);
  return control;
}

export function addSlider(
  panel: Panel,
  label: string,
  range: { min: number; max: number; value: number },
  onChange: (value: number) => unknown,
): HTMLInputElement {
  const input = panel.el('input', '', {
    type: 'range',
    min: String(range.min),
    max: String(range.max),
  }) as HTMLInputElement;
  input.value = String(range.value);
  input.addEventListener('input', () => void onChange(Number(input.value)));
  return addLabelled(panel, label, input);
}

export function addSelect(
  panel: Panel,
  label: string,
  options: readonly string[],
  onChange: (value: string) => unknown,
): HTMLSelectElement {
  const select = panel.el('select') as HTMLSelectElement;
  for (const option of options) select.append(panel.el('option', option));
  select.addEventListener('change', () => void onChange(select.value));
  return addLabelled(panel, label, select);
}

export function addToggle(
  panel: Panel,
  label: string,
  isOn: boolean,
  onChange: (isOn: boolean) => unknown,
): HTMLInputElement {
  const input = panel.el('input', '', {
    type: 'checkbox',
  }) as HTMLInputElement;
  input.checked = isOn;
  input.addEventListener('change', () => void onChange(input.checked));
  return addLabelled(panel, label, input);
}

export function addField(
  panel: Panel,
  label: string,
  value: string,
  onChange: (value: string) => unknown,
): HTMLInputElement {
  const input = panel.el('input', '', { type: 'text' }) as HTMLInputElement;
  input.value = value;
  input.addEventListener('change', () => void onChange(input.value));
  return addLabelled(panel, label, input);
}

/** A slider for the width of the dock. */
export function addWidthSlider(panel: Panel, s: WarDockManager): void {
  addSlider(
    panel,
    'Container width',
    { min: 300, max: 1600, value: 800 },
    (width) => (s.style.inlineSize = `${width}px`),
  );
}

/** A band or line over the first split, from one share of it to another. */
export interface Mark {
  from: number;
  to: number;
  background?: string;
}

/** Draws marks over the dock; they never take a pointer. */
export function createOverlay(panel: Panel, s: WarDockManager) {
  const layer = panel.el('div', '', { 'aria-hidden': 'true' });
  layer.style.cssText = 'position:absolute;inset:0;pointer-events:none';
  panel.stage.style.position = 'relative';
  panel.stage.append(layer);
  return (marks: readonly Mark[]): void => {
    layer.replaceChildren();
    const split = s.shadowRoot?.querySelector('.split');
    if (!split) return;
    const box = split.getBoundingClientRect();
    const base = panel.stage.getBoundingClientRect();
    for (const { from, to, background } of marks) {
      const mark = panel.el('div');
      mark.style.cssText = `position:absolute;top:${box.top - base.top}px;height:${box.height}px;left:${box.left - base.left + from * box.width}px;width:${Math.max(1, (to - from) * box.width)}px;background:${background ?? 'rgb(102 51 153 / 25%)'}`;
      layer.append(mark);
    }
  };
}

/** The pixels the panes of the split of a splitter share. */
function measureSpace(splitter: HTMLElement): number {
  const split = splitter.parentElement!;
  const isVertical = split.dataset['orientation'] === 'vertical';
  return Array.from(split.children)
    .filter((child) => child.classList.contains('cell'))
    .reduce((sum, cell) => {
      const rect = cell.getBoundingClientRect();
      return sum + (isVertical ? rect.height : rect.width);
    }, 0);
}

/**
 * Inputs for the two keyboard steps, in percent of the split or in pixels.
 * Pixels are turned into percent for the splitter that has the focus.
 */
export function addStepFields(panel: Panel, s: WarDockManager): void {
  const values = { step: 1, large: 10 };
  let unit = '%';
  let focused: HTMLElement | null = null;
  const apply = (): void => {
    const space = unit === 'px' && focused ? measureSpace(focused) : 100;
    const toPercent = (value: number) => (value / (space || 100)) * 100;
    s.keyboardStep = toPercent(values.step);
    s.keyboardLargeStep = toPercent(values.large);
  };
  s.addEventListener('focusin', () => {
    const active = s.shadowRoot?.activeElement as HTMLElement | null;
    focused = active?.classList.contains('sash') ? active : focused;
    apply();
  });
  addSelect(panel, 'Step unit', ['%', 'px'], (value) => {
    unit = value;
    apply();
  });
  const fields = [
    ['Step', 'step'],
    ['Large step', 'large'],
  ] as const;
  for (const [label, key] of fields)
    addField(panel, label, String(values[key]), (value) => {
      values[key] = Number(value) || values[key];
      apply();
    });
}
