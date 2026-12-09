import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A12-F08',
  'Lifecycle Events: created and removed',
  'war-created and war-removed report values entering and leaving.',
  [
    ['multiple', true],
    ['creatable', true],
  ],
  {
    setup: (box) => {
      const log = box.ownerDocument.createElement('pre');
      const lines: string[] = [];
      for (const type of ['war-created', 'war-removed'])
        box.addEventListener(type, () => {
          lines.push(type);
          log.textContent = lines.slice(-8).join('\n');
        });
      queueMicrotask(() => box.after(log));
    },
  },
);
