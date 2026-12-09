import type { WarGridSystem } from '@warlockcode/warui';
import { defineKitExample, type KitDemo } from './kit-example.js';

export const warGridSystemExample = defineKitExample<WarGridSystem>({
  tag: 'war-grid-system',
  react: 'WarGridSystem',
  events: [
    'war-breakpoint-change',
    'war-layout-change',
    'war-cell-move',
    'war-cell-resize',
    'war-error',
  ],
  prepare(grid, { el }) {
    grid.setAttribute('label', 'Layout');
    for (let i = 1; i <= 8; i++) {
      const cell = el('div', `Cell ${i}`, {
        'data-key': String(i),
        'data-span': '3',
      });
      cell.style.minBlockSize = `${2 + (i % 3)}rem`;
      grid.append(cell);
    }
  },
  show: (grid) => grid.focus(),
});

/** A range input in the button bar of the example. */
export function slider(
  demo: Pick<KitDemo<WarGridSystem>, 'stage' | 'doc'>,
  label: string,
  min: number,
  max: number,
  value: number,
  onInput: (value: number) => void,
): HTMLInputElement {
  const wrap = demo.doc.createElement('label');
  wrap.textContent = `${label} `;
  const input = demo.doc.createElement('input');
  input.type = 'range';
  input.min = String(min);
  input.max = String(max);
  input.value = String(value);
  input.addEventListener('input', () => onInput(Number(input.value)));
  wrap.append(input);
  demo.stage.firstElementChild?.append(wrap);
  return input;
}

/** The cells of the grid as they are drawn: column, width. */
export function placed(s: WarGridSystem): string {
  return s
    .getMeasurements()
    .map((m) => `${m.key}: x${m.x} y${m.y} w${m.width}`)
    .join(' | ');
}
