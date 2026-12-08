import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A06-F10',
  'Barcode and code scan input',
  'A fast burst of keys ending in Enter counts as a scan.',
  {
    attributes: [
      ['label', 'Scan a product'],
      ['scan', true],
    ],
    actions: [
      [
        'Simulate a scanner',
        (box) => {
          const input = box.shadowRoot!.querySelector('input')!;
          box.setQuery('4006381333931');
          for (const key of '4006381333931')
            input.dispatchEvent(new KeyboardEvent('keydown', { key }));
          input.dispatchEvent(
            new KeyboardEvent('keydown', { key: 'Enter', cancelable: true }),
          );
        },
      ],
    ],
    readout: (box) => {
      const last = box.eventLog
        .filter((entry) => entry.type === 'war-search')
        .pop();
      return last ? JSON.stringify(last.detail) : 'No scan yet.';
    },
  },
);
