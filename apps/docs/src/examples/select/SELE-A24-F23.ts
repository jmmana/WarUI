import { SelectColumnFilter } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A24-F23',
  'Server-Side Filter Model Wiring',
  'The selection becomes a filter model for the server.',
  {
    attributes: [['label', 'Server-Side Filter Model Wiring']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        const f = new SelectColumnFilter();
        f.toggle('open');
        return JSON.stringify(f.toModel('status'));
      })(),
  },
);
