import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F19',
  'Rollback on Failed Creation',
  'A rejected createHandler removes the chip and reports the error.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.createHandler = () => Promise.reject(new Error('server'));
    },
    actions: [['Paste doomed', (f) => f.pasteEntries('doomed')]],
  },
);
