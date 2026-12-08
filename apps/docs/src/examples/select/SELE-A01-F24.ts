import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A01-F24',
  'Late options',
  'The value is preset before the options arrive.',
  {
    options: [],
    props: { value: 'cherry' },
    actions: {
      'Options arrive': (e) => {
        e.options = [
          { value: 'apple', label: 'Apple' },
          { value: 'cherry', label: 'Cherry' },
        ];
      },
    },
    state: (e) => `value: ${JSON.stringify(e.value)}`,
  },
);
