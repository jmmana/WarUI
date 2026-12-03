import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A05-F05',
  'Data as text alternative',
  'The text form appears and matches the visual.',
  {
    name: 'text-alternative',
    label: 'Visibility',
    type: 'select',
    default: 'visible',
    options: [
      { value: 'none', label: 'None' },
      { value: 'visible', label: 'Visible' },
      { value: 'assistive', label: 'Assistive technology only' },
    ],
  },
  {},
  (panel, value, target) => {
    panel.textAlternative = value as 'none' | 'visible' | 'assistive';
  },
);
