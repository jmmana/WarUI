import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F08',
  'Heading level',
  'Change heading level and try the native trigger. Header actions remain independent.',
  { name: 'level', label: 'Heading level', type: 'number', default: 3 },
  {},
  (panel, value) => {
    panel.headingLevel = Number(value);
  },
);
