import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F10',
  title: 'Error isolation',
  description:
    'A failing window shows an error panel with retry and an event, while the others keep working.',
  expected: 'Break one window, then retry.',
  events: ['war-error', 'war-retry'],
  windows: [
    { heading: 'Fragile', x: '20', y: '20', content: '<p>Chart content</p>' },
    { heading: 'Healthy', x: '240', y: '90' },
  ],
  setup: ({ wins, button }) => {
    button('Break the chart', () => wins[0]!.fail(new Error('render failed')));
  },
});
