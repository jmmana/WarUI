import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A05-F02',
  'Accessible group label and item labels',
  'Editing the label updates the accessible name; the inspector shows the name and the value text of the slider.',
  [
    {
      name: 'label',
      label: 'aria-label',
      type: 'text',
      default: 'Product quality',
    },
  ],
  [['aria-label', 'Product quality']],
  {
    configure: (values) => [['aria-label', String(values['label'] ?? '')]],
    props: () => ({ value: 4 }),
    wire: (element, out) => {
      const inspect = () => {
        const base = element.shadowRoot?.querySelector('.base');
        out(
          `name: ${base?.getAttribute('aria-label') ?? ''} | value: ${
            base?.getAttribute('aria-valuetext') ?? ''
          }`,
        );
      };
      element.addEventListener('war-change', () =>
        queueMicrotask(() => setTimeout(inspect, 0)),
      );
      setTimeout(inspect, 0);
    },
  },
);
