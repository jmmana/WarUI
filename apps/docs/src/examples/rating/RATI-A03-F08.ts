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
  'RATI-A03-F08',
  'Custom colors',
  'Active, inactive and hover colors follow the --war-rating-*-color tokens.',
  [choice('preset', 'preset', 'amber', ['amber', 'emerald', 'rose', 'indigo'])],
  [
    ['default-value', '3.5'],
    ['allow-half', true],
  ],
  {
    configure: () => [
      ['default-value', '3.5'],
      ['allow-half', true],
    ],
    wire: (element) => {
      const presets: Record<string, [string, string, string]> = {
        amber: [
          'oklch(0.8 0.17 80)',
          'oklch(0.85 0.05 80)',
          'oklch(0.7 0.18 70)',
        ],
        emerald: [
          'oklch(0.65 0.17 155)',
          'oklch(0.88 0.05 155)',
          'oklch(0.55 0.17 155)',
        ],
        rose: [
          'oklch(0.62 0.22 15)',
          'oklch(0.88 0.05 15)',
          'oklch(0.52 0.22 15)',
        ],
        indigo: [
          'oklch(0.55 0.2 275)',
          'oklch(0.88 0.05 275)',
          'oklch(0.45 0.2 275)',
        ],
      };
      const apply = (name: string) => {
        const [active, inactive, hover] = presets[name] ?? presets.amber!;
        element.style.setProperty('--war-rating-active-color', active);
        element.style.setProperty('--war-rating-inactive-color', inactive);
        element.style.setProperty('--war-rating-hover-color', hover);
      };
      apply('amber');
      buttons(
        element,
        Object.keys(presets).map((name) => [name, () => apply(name)] as const),
      );
    },
  },
);
