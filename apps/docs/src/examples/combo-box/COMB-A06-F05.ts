import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A06-F05',
  'Outside Click and Escape Dismissal',
  'Clicking outside or pressing Escape dismisses the list.',
  [],
  {
    setup: (box) => {
      const log = box.ownerDocument.createElement('pre');
      const lines: string[] = [];
      for (const type of ['war-open', 'war-close'])
        box.addEventListener(type, () => {
          lines.push(type);
          log.textContent = lines.slice(-8).join('\n');
        });
      queueMicrotask(() => box.after(log));
    },
  },
);
