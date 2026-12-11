import { selectPropsAt } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F25',
  'Versioned docs with prop changelog',
  'Props available at each version, with deprecations.',
  {
    attributes: [['label', 'Versioned docs with prop changelog']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        ['1.1.0', '1.6.0', '2.0.0'].map((v) => [
          v,
          selectPropsAt(
            [
              {
                prop: 'a',
                added: '1.0.0',
                deprecated: '1.5.0',
                removed: '2.0.0',
              },
              { prop: 'b', added: '1.2.0' },
            ],
            v,
          ),
        ]),
      ),
  },
);
