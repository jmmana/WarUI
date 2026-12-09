import { warComboBoxExample } from '../../lib/combo-box-example.js';

export default warComboBoxExample(
  'COMB-A03-F14',
  'Batched Resolution for Multi-Select',
  'All missing ids of a multiple selection are resolved in one call.',
  [['multiple', true]],
  {
    options: [],
    setup: (box) => {
      box.textField = 'name';
      box.values = ['u1', 'u2', 'u3'];
      const note = box.ownerDocument.createElement('p');
      queueMicrotask(() => box.after(note));
      box.resolveLabels = async (ids) => {
        note.textContent = `1 call for ${ids.length} ids`;
        return ids.map((id) => ({ name: `User ${String(id).slice(1)}` }));
      };
    },
  },
);
