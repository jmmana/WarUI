import { warComboBoxExample } from '../../lib/combo-box-example.js';
import { contacts } from '../../lib/combo-data.js';
import { check } from '../../lib/element-example.js';

export default warComboBoxExample(
  'COMB-A07-F14',
  'Grid Popup Variant (role=grid)',
  'A grid popup with aria-haspopup=grid: Up and Down move between rows, Left and Right between cells (mirrored in RTL), Enter on the action cell emits war-cell-activate.',
  [
    ['popup-type', 'grid'],
    ['text-field', 'name'],
  ],
  {
    options: contacts,
    controls: [check('action', 'Action column', true)],
    setup: (box, values) => {
      box.columns = [
        { field: 'name', header: 'Name' },
        { field: 'email', header: 'Email' },
        ...(values.action === false
          ? []
          : [{ field: 'invite', header: 'Invite', action: true }]),
      ];
    },
  },
);
