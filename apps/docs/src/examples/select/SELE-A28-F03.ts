import { selectSnippetVariants } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A28-F03',
  'Copy snippet with variants',
  'Snippet only, full component, or with imports.',
  {
    attributes: [['label', 'Copy snippet with variants']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectSnippetVariants('<war-select></war-select>', 'City picker'),
        null,
        1,
      ),
  },
);
