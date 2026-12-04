import { check, choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A06-F08',
  'Custom slotted icon',
  'Renders custom icon cleanly across rating items and updates selection state.',
  [
    check('custom', 'Toggle Custom Icon', true),
    choice('value', 'Rating value', '3', ['0', '1', '2', '3', '4', '5']),
  ],
  [['default-value', '3']],
  {
    configure: (values) => [
      ['default-value', String(values.value)],
      ...(values.custom ? ([['data-custom', true]] as const) : []),
    ],
    wire: (element, out) => {
      if (element.hasAttribute('data-custom')) {
        const ns = 'http://www.w3.org/2000/svg';
        const doc = element.ownerDocument;
        const icon = doc.createElementNS(ns, 'svg');
        icon.setAttribute('slot', 'icon');
        icon.setAttribute('viewBox', '0 0 24 24');
        const path = doc.createElementNS(ns, 'path');
        path.setAttribute('d', 'M12 2l9 10-9 10-9-10z');
        icon.append(path);
        element.append(icon);
      }
      out('Custom icon is decorative (aria-hidden)');
    },
  },
);
