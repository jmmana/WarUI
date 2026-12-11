import { selectValidateComposition } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A26-F26',
  'Dev-mode composition validator',
  'Reports missing labels, duplicate ids and role overrides.',
  {
    attributes: [['label', 'Dev-mode composition validator']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      JSON.stringify(
        selectValidateComposition([
          { part: 'Listbox', props: { id: 'x' } },
          { part: 'Option', props: { id: 'x', role: 'button' } },
        ]),
      ),
  },
);
