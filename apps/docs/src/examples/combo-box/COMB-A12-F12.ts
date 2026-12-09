import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F12',
  'Event Ordering Guarantees and Timeline',
  'A timeline of events shows their order for one selection.',
  [],
  {
    setup: (box) => {
      const log = box.ownerDocument.createElement('pre');
      const lines: string[] = [];
      for (const type of [
        'war-before-open',
        'war-open',
        'war-input',
        'war-filtering',
        'war-selecting',
        'war-change',
        'war-before-close',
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
