import { warSearchBoxDemo } from '../../lib/search-box-demo.js';

export default warSearchBoxDemo(
  'SEAR-A03-F07',
  'Search within results',
  'Each Enter narrows the previous results; steps can be removed.',
  {
    attributes: [
      ['label', 'Refine'],
      ['refine', true],
      ['filter-in', '.refine-item'],
    ],
    setup: (box) => {
      queueMicrotask(() => {
        const list = box.ownerDocument.createElement('ul');
        for (const text of [
          'Annual report 2025',
          'Annual report 2026',
          'Weekly report 2026',
          'Meeting notes 2026',
        ]) {
          const item = box.ownerDocument.createElement('li');
          item.className = 'refine-item';
          item.textContent = text;
          list.append(item);
        }
        box.after(list);
      });
    },
    readout: (box) =>
      `steps: ${box.refinements.join(' › ') || 'type "report", Enter, then "2026", Enter'}`,
  },
);
