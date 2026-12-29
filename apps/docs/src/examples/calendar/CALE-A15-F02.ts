import { rejectionExample } from '../../lib/calendar-rejection-demo.js';

export default rejectionExample({
  featureId: 'CALE-A15-F02',
  title: 'Double-Booking Prevention on Create, Drag and Resize',
  description: 'A move, a resize or a new event of the editor that would overlap in a room that refuses it is rejected.',
  expectedBehavior: 'In Room A the change is refused, the event stays and eventchangerejected names overlap; Room B accepts it.',
  api: [
    { kind: 'Option', name: 'resources[].eventOverlap', type: 'boolean', description: 'Overrides eventOverlap for one resource.' },
    { kind: 'Option', name: 'revertOnReject', type: "'instant' | 'animate'", description: 'How a refused event goes back.' },
    { kind: 'Event', name: 'eventchangerejected', type: '{ change, event, reasons }', description: 'What was tried and why it was refused.' },
    { kind: 'Event', name: 'beforeeventchange', type: '{ change, event }', description: 'Return false to refuse a move or resize.' },
  ],
  options: { revertOnReject: 'instant' },
  controls: 'overlap',
});
