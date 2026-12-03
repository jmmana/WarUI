import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F14',
  title: 'View hierarchy: startView, minView, maxView',
  description:
    'Controls which view opens first and how far the user can drill down or up.',
  expectedBehavior:
    'The picker opens at startView. Choosing a year drills to months, then days. Clicking the header drills up but never beyond maxView. Invalid combinations are corrected with a development warning.',
  controls: [
    select('startView', 'startView', 'year', [
      'day',
      'month',
      'year',
      'decade',
    ]),
    select('maxView', 'maxView', 'decade', ['month', 'year', 'decade']),
    select('mode', 'mode', 'date', ['date', 'month', 'week']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'startView',
      type: "'day' | 'month' | 'quarter' | 'year' | 'decade'",
      description: 'First view.',
    },
    {
      kind: 'Property',
      name: 'minView',
      type: 'ViewName',
      description: 'Finest view.',
    },
    {
      kind: 'Property',
      name: 'maxView',
      type: 'ViewName',
      description: 'Coarsest view.',
    },
    {
      kind: 'Event',
      name: 'war-view-change',
      type: '{ view, previousView, reason }',
      description: 'The shown view changed.',
    },
  ],
  attributes: [
    ['mode', 'date'],
    ['start-view', 'year'],
  ],
  props: (v) => ({
    mode: v.mode,
    valueType: 'date',
    display: 'inline',
    startView: v.startView,
    maxView: v.maxView,
  }),
});
