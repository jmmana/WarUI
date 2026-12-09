import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F03',
  'Basic Event Catalog',
  'The event names fire in the order shown.',
  [],
  {
    setup: (box) => {
      const log = box.ownerDocument.createElement('pre');
      const lines: string[] = [];
      for (const type of [
        'war-input',
        'war-filter-change',
        'war-open',
        'war-change',
        'war-close',
      ])
        box.addEventListener(type, () => {
          lines.push(type);
          log.textContent = lines.slice(-8).join('\n');
        });
      queueMicrotask(() => box.after(log));
    },
  },
);
