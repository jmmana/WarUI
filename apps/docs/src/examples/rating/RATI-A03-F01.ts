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
  'RATI-A03-F01',
  'Half and whole selection',
  'Clicking the left half of an item selects x.5, the right half selects the whole value.',
  [],
  [
    ['allow-half', true],
    ['max', '5'],
  ],
  {
    configure: () => [
      ['allow-half', true],
      ['max', '5'],
    ],
    wire: (element, out) => {
      const rating = element as RatingEl;
      buttons(element, [
        ['2.5', () => (rating.value = 2.5)],
        ['3', () => (rating.value = 3)],
      ]);
      out('Click an item half');
    },
  },
);
