import { SelectGridCellEditor } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F15',
  'Validation and Rejected Commit',
  'A failing validator keeps the editor open with the message.',
  {
    attributes: [['label', 'Validation and Rejected Commit']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = new SelectGridCellEditor('a', {
          validate: (v) => (v === 'x' ? 'Not allowed' : null),
        });
        c.activate('enter');
        c.draft = 'x';
        c.commit('enter');
        return String(c.error);
      })(),
  },
);
