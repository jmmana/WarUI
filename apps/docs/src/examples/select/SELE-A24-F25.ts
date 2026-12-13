import { SelectColumnFilter } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F25',
  'Filter State Persistence and Restore',
  'The filter serializes to text and restores later.',
  {
    attributes: [['label', 'Filter State Persistence and Restore']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const f = new SelectColumnFilter();
        f.toggle('a');
        const g = new SelectColumnFilter();
        g.restore(f.save());
        return JSON.stringify(g.toModel('c'));
      })(),
  },
);
