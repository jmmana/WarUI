import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A07-F12',
  'Bulk action toolbar',
  'A toolbar shows the selection count and actions when something is selected.',
  [],
  {
    setup: (f) => {
      f.toolbar = true;
      f.value = ['Austria', 'Brazil'];
      f.commands = [{ id: 'export', label: 'Export', run: () => undefined }];
    },
    actions: [['Read value', (f) => ({ value: f.value })]],
  },
);
