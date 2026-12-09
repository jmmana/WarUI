import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A06-F10',
  'Time slot and booking list',
  'Booking slots are shown in the chosen time zone.',
  {
    attributes: [
      ['label', 'Pick a slot'],
      ['preset', 'slots'],
      ['time-zone', 'UTC'],
    ],
    setup: ({ s, button }) => {
      s.items = [
        { value: '1', text: 'Consultation A', start: '2026-12-10T14:00:00Z' },
        {
          value: '2',
          text: 'Consultation B',
          start: '2026-12-10T16:30:00Z',
          disabled: true,
          disabledReason: 'Booked',
        },
      ];
      for (const zone of ['UTC', 'America/Bogota', 'Asia/Tokyo'])
        button(zone, () => {
          s.timeZone = zone;
        });
    },
    code: "s.items = [{ value: '1', text: 'Consultation A', start: '2026-12-10T14:00:00Z' }, { value: '2', text: 'Consultation B', start: '2026-12-10T16:30:00Z', disabled: true, disabledReason: 'Booked' }];\nfor (const zone of ['UTC', 'America/Bogota', 'Asia/Tokyo']) button(zone, () => { s.timeZone = zone; });",
  },
);
