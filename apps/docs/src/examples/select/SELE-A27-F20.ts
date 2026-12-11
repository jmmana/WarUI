import { selectScrollToOption } from '@warlockcode/warui';
import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A27-F20',
  'Virtual scroll harness support',
  'Select an option that is not rendered yet.',
  {
    attributes: [['label', 'Virtual scroll harness support']],
    options: ['One', 'Two', 'Three'],
    state: () =>
      (() => {
        let first = 0;
        const list = {
          rendered: () => [`r${first}`],
          scrollToOption: (v: string) => (first = Number(v.slice(1))),
        };
        return `r900 reachable: ${selectScrollToOption(list, 'r900')}`;
      })(),
  },
);
