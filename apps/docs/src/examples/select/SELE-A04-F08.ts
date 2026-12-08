import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F08',
  'Description Accessor (Secondary Text)',
  'option-description names the secondary text field.',
  {
    attributes: [
      ['label', 'Plan'],
      ['option-description', 'price'],
    ],
    options: [
      { label: 'Basic', price: 'Free' },
      { label: 'Team', price: '9 per month' },
    ],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
