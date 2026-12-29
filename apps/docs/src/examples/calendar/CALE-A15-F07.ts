import { rejectionExample } from '../../lib/calendar-rejection-demo.js';

export default rejectionExample({
  featureId: 'CALE-A15-F07',
  title: 'Buffer Time Before and After Events',
  description: 'Setup and cleanup time around events counts in the checks and is drawn faded.',
  expectedBehavior: 'A booking cannot start within 15 minutes after another one ends; the faded zones show with showBuffers.',
  api: [
    { kind: 'Option', name: 'bufferBefore, bufferAfter', type: 'number | null', description: 'Minutes; the event, then the resource, win over them.' },
    { kind: 'Option', name: 'bufferOverlap', type: 'boolean', description: 'Lets two buffers share time.' },
    { kind: 'Option', name: 'showBuffers', type: 'boolean', description: 'Draws the zones.' },
  ],
  options: { bufferAfter: 15, showBuffers: true, rejectionFeedback: { mode: 'toast' } },
  controls: 'buffers',
});
