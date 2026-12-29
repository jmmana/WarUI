import { rejectionExample } from '../../lib/calendar-rejection-demo.js';

export default rejectionExample({
  featureId: 'CALE-A15-F09',
  title: 'Availability Windows',
  description: 'Each resource can only be booked inside its availability.',
  expectedBehavior: 'In enforce mode a change outside an interval is refused; in shade mode it is allowed and the event is marked.',
  openCriteria: [
    { index: 3, reason: 'The unavailable hours are not shaded on the grid yet; only the events outside them are marked.' },
  ],
  api: [
    { kind: 'Option', name: 'resources[].availability', type: '{ daysOfWeek, startTime, endTime }[]', description: 'Intervals; an empty list means never.' },
    { kind: 'Option', name: 'availabilityConstraint', type: '"enforce" | "shade"', description: 'Refuse, or only mark.' },
  ],
  options: { rejectionFeedback: { mode: 'toast' } },
  controls: 'availability',
});
