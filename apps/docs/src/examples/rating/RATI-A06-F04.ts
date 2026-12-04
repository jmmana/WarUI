import { choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

const presets: Readonly<Record<string, string>> = {
  default: '',
  pill: 'war-rating[data-preset="pill"]::part(item){border-radius:var(--war-radius-lg,999px);outline:1px solid var(--war-color-border,GrayText);}',
  bold: 'war-rating[data-preset="bold"]::part(label){font-weight:700;letter-spacing:.04em;}',
  accent:
    'war-rating[data-preset="accent"]::part(item-active){color:var(--war-color-danger,Highlight);}',
};

export default ratingExample(
  'RATI-A06-F04',
  'Granular CSS Shadow Parts',
  'External ::part() styles apply cleanly without breaking selection or ARIA attributes.',
  [
    choice('preset', 'Styling preset', 'default', ['default', 'pill', 'bold', 'accent']),
  ],
  [
    ['default-value', '3'],
    ['show-label', true],
  ],
  {
    configure: (values) => [
      ['default-value', '3'],
      ['show-label', true],
      ['data-preset', String(values.preset)],
    ],
    wire: (element) => {
      const style = element.ownerDocument.createElement('style');
      style.textContent =
        presets[element.getAttribute('data-preset') ?? 'default'] ?? '';
      element.parentElement?.append(style);
    },
  },
);
