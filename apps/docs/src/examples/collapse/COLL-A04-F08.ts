import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A04-F08',
  'Measure the read-more preview',
  'Change the copy and observe whether the trigger is needed.',
  {
    name: 'content',
    label: 'Preview text',
    type: 'text',
    default: 'A short note.',
  },
  { 'auto-toggle': '', lines: '1', label: 'Show more' },
  (panel, value) => {
    panel.textContent = String(value);
  },
);
