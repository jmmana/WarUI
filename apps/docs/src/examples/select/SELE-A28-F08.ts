import { selectParseJsdoc } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F08',
  'JSDoc editor hover documentation',
  'Summary, default, since and example tags parse into a row.',
  {
    attributes: [['label', 'JSDoc editor hover documentation']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectParseJsdoc(
          'size',
          'string',
          '/**\n * Control height.\n * @default md\n * @since 1.0.0\n */',
        ),
      ),
  },
);
