import { collapseExample } from '../../lib/collapse-example.js';

export default collapseExample(
  'COLL-A01-F05',
  'Lazy content',
  'Toggle whether the composed content is retained after the panel closes.',
  {
    name: 'keep-mounted',
    label: 'Keep mounted',
    type: 'checkbox',
    default: false,
  },
  { lazy: '' },
  (panel, value) => {
    panel.keepMounted = value === true;
  },
  '<label>Notes <input value="Draft"></label>',
);
