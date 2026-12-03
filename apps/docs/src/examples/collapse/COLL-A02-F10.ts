import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F10',
  'Header click zones',
  'Change toggle only from the icon and try the native trigger. Header actions remain independent.',
  {
    name: 'icon',
    label: 'Toggle only from the icon',
    type: 'checkbox',
    default: true,
  },
  {},
  (panel, value) => {
    panel.triggerArea = value === true ? 'icon' : 'header';
  },
);
