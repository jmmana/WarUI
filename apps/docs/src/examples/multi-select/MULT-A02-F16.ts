import { warMultiSelectExample } from '../../lib/multi-select-example.js';

export default warMultiSelectExample(
  'MULT-A02-F16',
  'Option factory function',
  'options is a factory that reads optionsContext.',
  [],
  {
    setup: (f) => {
      f.optionsContext = { prefix: 'Team' };
      f.options = (c: Record<string, unknown>) =>
        ['A', 'B'].map((x) => `${String(c['prefix'])} ${x}`);
    },
    actions: [
      [
        'Switch prefix',
        (f) => {
          f.optionsContext = { prefix: 'Squad' };
          return { ok: true };
        },
      ],
    ],
  },
);
