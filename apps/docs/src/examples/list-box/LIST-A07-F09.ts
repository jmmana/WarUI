import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A07-F09',
  'High contrast and forced colours',
  'In forced colours, selection and borders use system colours.',
  {
    attributes: [
      ['label', 'Forced colours'],
      ['value', 'banana'],
    ],
    setup: ({ s, button }) => {
      button('Preview forced colours', () => {
        s.forcedColors = s.forcedColors === 'active' ? 'auto' : 'active';
      });
    },
    code: "button('Preview forced colours', () => { s.forcedColors = s.forcedColors === 'active' ? 'auto' : 'active'; });",
  },
);
