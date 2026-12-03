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
  'RATI-A03-F07',
  'Dynamic max',
  'Changing max updates the item count and clamps value only when it is above max.',
  [],
  [
    ['default-value', '3'],
    ['max', '5'],
  ],
  {
    configure: () => [
      ['default-value', '3'],
      ['max', '5'],
    ],
    wire: (element, out) => {
      const rating = element as RatingEl;
      const show = () => out(`value ${rating.value}, max ${rating.max}`);
      buttons(
        element,
        [3, 5, 10].map(
          (n) =>
            [
              `max ${n}`,
              () => {
                rating.max = n;
                queueMicrotask(show);
              },
            ] as const,
        ),
      );
      show();
    },
  },
);
