import { selectOptionTestId } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F03',
  'Value-derived option testids',
  'Pick an option by business key, not by index.',
  {
    attributes: [['label', 'Value-derived option testids']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify([
        selectOptionTestId('New York', 'city'),
        selectOptionTestId(42),
        selectOptionTestId(
          { id: 7 },
          'u',
          (v) => `id ${(v as { id: number }).id}`,
        ),
      ]),
  },
);
