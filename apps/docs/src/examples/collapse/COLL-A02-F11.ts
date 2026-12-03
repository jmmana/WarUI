import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A02-F11',
  'Header progress',
  'Change progress percent and try the native trigger. Header actions remain independent.',
  { name: 'progress', label: 'Progress percent', type: 'number', default: 60 },
  {},
  (panel, value) => {
    panel.progress = Number(value);
    panel.progressLabel = 'Checklist completion';
  },
);
