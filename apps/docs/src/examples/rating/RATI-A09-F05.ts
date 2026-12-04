import { WarUITestMode } from '@warlockcode/warui';
import { hostAttributes } from '../../lib/rating-a09.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A09-F05',
  'Deterministic testing hooks',
  'data-war-* attributes update synchronously and transitions run in 0ms under WarUITestMode.',
  [
    { name: 'readonly', label: 'readonly', type: 'checkbox', default: false },
    { name: 'disabled', label: 'disabled', type: 'checkbox', default: false },
    {
      name: 'testMode',
      label: 'WarUITestMode',
      type: 'checkbox',
      default: false,
    },
  ],
  [
    ['allow-half', true],
    ['value', '2.5'],
  ],
  {
    configure: (values) => {
      WarUITestMode.instantTransitions = values.testMode === true;
      return [
        ['allow-half', true],
        ['value', '2.5'],
        ['readonly', values.readonly === true],
        ['disabled', values.disabled === true],
      ];
    },
    wire: (element, out) => {
      const show = () => out(hostAttributes(element));
      element.addEventListener('war-change', show);
      element.addEventListener('war-hover-change', show);
      void (
        element as HTMLElement & { updateComplete: Promise<unknown> }
      ).updateComplete.then(show);
    },
  },
);
