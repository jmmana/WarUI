import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F02',
  'Icon and position',
  'Change place icon first and try the native trigger. Header actions remain independent.',
  { name: 'start', label: 'Place icon first', type: 'checkbox', default: true },
  {},
  (panel, value) => {
    panel.icon = 'chevron';
    panel.iconPosition = value === true ? 'start' : 'end';
  },
);
