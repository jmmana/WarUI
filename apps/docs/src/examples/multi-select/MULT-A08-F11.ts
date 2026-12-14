import { warMultiSelectExample } from '../../lib/multi-select-example.js';
import { msFlip, msAlignOffset, msPortal } from '@warlockcode/warui';
export default warMultiSelectExample(
  'MULT-A08-F11',
  'Portal versus inline rendering',
  'The listbox can move to the page body to escape clipping parents, then return.',
  [],
  {
    actions: [
      [
        'Portal round trip',
        (f) =>
          (() => {
            f.show();
            const lb =
              f.shadowRoot?.querySelector<HTMLElement>('[part=listbox]');
            if (!lb) return 'closed';
            const back = msPortal(lb, f);
            const inBody = lb.parentElement === document.body;
            back();
            return { inBody, restored: lb.getRootNode() === f.shadowRoot };
          })(),
      ],
    ],
  },
);
