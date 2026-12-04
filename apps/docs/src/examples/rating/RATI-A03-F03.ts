import { choice } from '../../lib/element-example.js';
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
  'RATI-A03-F03',
  'Circle scale preset',
  'Renders circle icons and updates selection and war-change.',
  [choice('size', 'size', 'md', ['sm', 'md', 'lg'])],
  [
    ['icon', 'circle'],
    ['max', '5'],
  ],
  {
    configure: (values) => [
      ['icon', 'circle'],
      ['max', '5'],
      ['size', String(values.size)],
    ],
    wire: (element, out) => {
      const rating = element as RatingEl;
      buttons(
        element,
        [0, 1, 2, 3, 4, 5].map(
          (n) => [String(n), () => (rating.value = n)] as const,
        ),
      );
      out('Select a rating');
    },
  },
);
