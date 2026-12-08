import { selectDemo } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A04-F04',
  'Field Name Accessors (labelField / valueField)',
  'option-label and option-value name the fields.',
  {
    attributes: [
      ['label', 'Region'],
      ['option-label', 'name'],
      ['option-value', 'id'],
    ],
    options: [
      { id: 1, name: 'North' },
      { id: 2, name: 'South' },
    ],
    state: (el) => `value: ${JSON.stringify(el.getValue())}`,
  },
);
