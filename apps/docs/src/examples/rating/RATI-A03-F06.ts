import { ratingExample } from '../../lib/rating-example.js';

type RatingEl = HTMLElement & {
  value: number;
  max: number;
  readonly: boolean;
  disabled: boolean;
  clear(): void;
};

/** Adds one button per entry that runs `apply` on the rating. */
function buttons(
  element: HTMLElement,
  entries: readonly (readonly [string, () => void])[],
): void {
  const doc = element.ownerDocument;
  const bar = doc.createElement('div');
  for (const [text, run] of entries) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', run);
    bar.append(button);
  }
  element.parentElement?.append(bar);
}

export default ratingExample(
  'RATI-A03-F06',
  'Clear with clear()',
  'Call clear() to reset the value to 0 and emit war-change.',
  [],
  [
    ['default-value', '4'],
    ['allow-clear', 'true'],
  ],
  {
    configure: () => [
      ['default-value', '4'],
      ['allow-clear', 'true'],
    ],
    wire: (element) => {
      buttons(element, [['Call clear()', () => (element as RatingEl).clear()]]);
    },
  },
);
