import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F12',
  title: 'Inline (static) display',
  description: 'The calendar is rendered in the page flow with no popup.',
  expectedBehavior:
    'The panel is always visible. Selecting updates the value without any close behaviour. Changing the mode swaps the views. showInput adds the text field above the panel.',
  controls: [
    select('mode', 'mode', 'date', [
      'date',
      'time',
      'datetime',
      'month',
      'quarter',
      'year',
      'decade',
      'week',
    ]),
    check('showInput', 'showInput', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'display',
      type: "'popup' | 'inline'",
      description: 'Inline renders the panel in flow.',
    },
    {
      kind: 'Property',
      name: 'showInput',
      type: 'boolean',
      description: 'Show the text input with an inline panel.',
    },
  ],
  attributes: [
    ['display', 'inline'],
    ['mode', 'date'],
  ],
  props: (v) => ({
    mode: v.mode,
    valueType: 'date',
    display: 'inline',
    showInput: v.showInput,
  }),
});
