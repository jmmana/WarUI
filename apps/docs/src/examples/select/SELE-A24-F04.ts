import { SelectGridCellEditor } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F04',
  'Commit Semantics',
  'Commit only for the enabled reasons: pick, enter, tab or blur.',
  {
    attributes: [['label', 'Commit Semantics']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const c = new SelectGridCellEditor('a', { commitOn: ['tab'] });
        c.activate('enter');
        return `blur: ${String(c.commit('blur'))}, tab: ${String(c.commit('tab'))}`;
      })(),
  },
);
