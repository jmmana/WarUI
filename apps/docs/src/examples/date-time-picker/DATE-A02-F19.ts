import { check, pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F19',
  title: 'Datetime layout variants',
  description:
    'The date and time parts can sit side by side, stacked or in tabs.',
  expectedBehavior:
    'In tabs, picking a day switches to the Time tab when autoAdvanceToTime is on. In side-by-side both parts show at once; stacked puts the time under the calendar. For tabs on narrow screens only, set timePanelLayout="auto". showTabValues writes the picked date and time in the tabs.',
  controls: [
    select('datetimeLayout', 'datetimeLayout', 'tabs', [
      'side-by-side',
      'stacked',
      'tabs',
    ]),
    check('autoAdvanceToTime', 'autoAdvanceToTime', true),
    check('showTabValues', 'showTabValues', true),
    check('narrowTabs', 'timePanelLayout="auto"', false),
  ],
  api: [
    {
      kind: 'Property',
      name: 'datetimeLayout',
      type: "'side-by-side' | 'stacked' | 'tabs'",
      description: 'Layout of date and time.',
    },
    {
      kind: 'Property',
      name: 'autoAdvanceToTime',
      type: 'boolean',
      description: 'Switch tabs after a day pick.',
    },
    {
      kind: 'Property',
      name: 'showTabValues',
      type: 'boolean',
      description: 'Each tab also shows the picked date or time.',
    },
    {
      kind: 'Property',
      name: 'timePanelLayout',
      type: "'auto' | 'side' | 'tabs' | 'stacked'",
      description: 'auto uses tabs under layoutBreakpoint.',
    },
  ],
  attributes: [
    ['mode', 'datetime'],
    ['datetime-layout', 'tabs'],
  ],
  props: (v) => ({
    mode: 'datetime',
    valueType: 'date',
    display: 'inline',
    datetimeLayout: v.datetimeLayout,
    autoAdvanceToTime: v.autoAdvanceToTime,
    showTabValues: v.showTabValues,
    timePanelLayout: v.narrowTabs ? 'auto' : undefined,
    defaultValue: new Date('2024-05-17T14:30:00Z'),
  }),
});
