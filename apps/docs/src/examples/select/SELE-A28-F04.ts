import { selectParseJsdoc } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F04',
  'Auto-generated API reference table',
  'A row built from the JSDoc of a prop.',
  {
    attributes: [['label', 'Auto-generated API reference table']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectParseJsdoc(
          'multiple',
          'boolean',
          '/**\n * Allows several values.\n * @default false\n * @since 1.2.0\n * @example <war-select multiple>\n */',
        ),
      ),
  },
);
