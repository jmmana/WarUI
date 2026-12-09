import type { WarMasonry } from '@warlockcode/warui';
import { defineKitExample, type KitDemo } from './kit-example.js';

const HEIGHTS = [90, 140, 70, 180, 110, 60, 150, 100, 130, 80, 170, 120];
const GROUPS = ['news', 'photo', 'video'];

export const warMasonryExample = defineKitExample<WarMasonry>({
  tag: 'war-masonry',
  react: 'WarMasonry',
  events: [
    'war-items-change',
    'war-item-resize',
    'war-reorder',
    'war-item-visible',
    'war-item-hidden',
    'war-animation-start',
    'war-animation-end',
    'war-animation-cancel',
    'war-error',
  ],
  prepare(masonry, { el }) {
    masonry.setAttribute('label', 'Cards');
    HEIGHTS.forEach((height, index) => {
      const group = GROUPS[index % GROUPS.length]!;
      const card = el('article', `Card ${index + 1} (${group})`, {
        'data-key': String(index + 1),
        'data-group': group,
        'aria-label': `Card ${index + 1}`,
      });
      card.style.minBlockSize = `${height}px`;
      masonry.append(card);
    });
  },
  show: (masonry) => masonry.layout(),
});

/** A range input in the button bar of the example. */
export function slider(
  demo: Pick<KitDemo<WarMasonry>, 'stage' | 'doc'>,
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

/** The sentence a log line shows for the current layout. */
export function summary(s: WarMasonry): string {
  return `${s.columnCount} columns, heights ${s.getColumnHeights().map(Math.round).join(' / ')}`;
}
