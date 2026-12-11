import { selectReevaluate } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A19-F19',
  'Orientation and resize resilience',
  'Mode and sheet height recompute while open state and active option stay.',
  {
    attributes: [['label', 'Orientation and resize resilience']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectReevaluate(
          { open: true, active: 4, scrollTop: 120 },
          { width: 390, height: 800 },
        ),
        selectReevaluate(
          { open: true, active: 4, scrollTop: 120 },
          { width: 800, height: 390 },
        ),
      ]),
  },
);
