import { collapseExample } from '../../lib/collapse-example.js';
export default collapseExample(
  'COLL-A04-F07',
  'Show more and show less',
  'Change the visible line limit while the disclosure is closed.',
  {
    name: 'lines',
    label: 'Preview lines',
    type: 'number',
    default: 2,
    min: 1,
    max: 6,
  },
  { label: 'Show more' },
  undefined,
  '<p>Review the detailed information for this report. The summary can wrap to several lines when the viewport is narrow. The full narrative is available when the panel opens.</p><p>Additional paragraph for a multi-line preview.</p>',
);
