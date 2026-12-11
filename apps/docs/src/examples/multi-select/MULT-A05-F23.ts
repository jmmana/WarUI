import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A05-F23',
  'Cancelable beforeCreate Interception',
  'beforeCreate can cancel an entry or replace its text.',
  [],
  {
    setup: (f) => {
      f.allowCreate = true;
      f.beforeCreate = (t) => (t === 'spam' ? false : t);
    },
    actions: [['Paste spam,real', (f) => f.pasteEntries('spam,real')]],
  },
);
