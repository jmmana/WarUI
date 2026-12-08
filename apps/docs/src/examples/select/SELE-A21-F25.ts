import { selectDemo, later } from '../../lib/select-demo-kit.js';

export default selectDemo(
  'SELE-A21-F25',
  'Async availability resolver',
  'On open, a service says which rooms are booked; answers are cached.',
  {
    options: ['Room A', 'Room B', 'Room C'],
    props: {
      resolveAvailability: () =>
        later(new Map([['Room B', 'Booked until 3pm']]), 700),
    },
    events: ['war-availability-resolved'],
  },
);
