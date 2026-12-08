import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A01-F10',
  title: 'Lifecycle events',
  description:
    'Create, open, activate, deactivate, move, resize and close, each with a cause.',
  expected: 'Interact with the two windows and read the order in the log.',
  events: [
    'war-create',
    'war-before-open',
    'war-activate',
    'war-open',
    'war-deactivate',
    'war-move',
    'war-resize',
    'war-before-close',
    'war-close',
  ],
  windows: [
    { heading: 'First', x: '10', y: '10', resizable: true },
    { heading: 'Second', x: '120', y: '80' },
  ],
});
