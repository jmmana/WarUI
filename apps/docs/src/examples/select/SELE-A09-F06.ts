import { selectDemo, people } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A09-F06',
  'Check Indicator Styles and Position',
  'The selected option carries a check mark.',
  {
    attributes: [
      ['label', 'Person'],
      ['placeholder', 'Pick a person'],
      ['check-indicator', true],
    ],
    options: people,
    props: { value: 'grace' },
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
