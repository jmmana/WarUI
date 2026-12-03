import { pickerExample, select } from '../../lib/datetime-example.js';

export default pickerExample({
  featureId: 'DATE-A02-F03',
  title: 'Date + time mode',
  description:
    'Combines the day grid and time columns and commits a full timestamp, immediately or after confirmation.',
  expectedBehavior:
    'In confirm mode picking a day and a time only updates a pending preview; OK commits and emits one change, Cancel restores the previous value. In immediate mode every pick emits a change. Picking a day keeps the chosen time.',
  controls: [
    select('commitMode', 'commitMode', 'confirm', ['confirm', 'immediate']),
    select('hourCycle', 'hourCycle', 'h23', ['h23', 'h12']),
  ],
  api: [
    {
      kind: 'Property',
      name: 'mode',
      type: "'datetime'",
      description: 'Date and time together.',
    },
    {
      kind: 'Property',
      name: 'commitMode',
      type: "'immediate' | 'confirm'",
      description: 'When panel picks commit.',
    },
    {
      kind: 'Property',
      name: 'hourCycle',
      type: "'h12' | 'h23'",
      description: 'Clock style.',
    },
  ],
  attributes: [
    ['mode', 'datetime'],
    ['commit-mode', 'confirm'],
  ],
  props: (v) => ({
    mode: 'datetime',
    valueType: 'date',
    commitMode: v.commitMode,
    hourCycle: v.hourCycle,
  }),
  setup(h, v) {
    h.button('Open popup', () => {
      h.el.show();
    });
  },
});
