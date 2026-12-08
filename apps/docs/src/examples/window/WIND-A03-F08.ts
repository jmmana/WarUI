import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A03-F08',
  title: 'Single instance',
  description:
    'A singleton key focuses the existing window instead of opening a duplicate.',
  expected:
    'Open help twice: the first one is focused. Notes can be opened many times.',
  windows: [{ heading: 'Work', x: '10', y: '10' }],
  setup: ({ add, button }) => {
    button('Open help', () =>
      add({ heading: 'Help', singleton: 'demo-help', x: '150', y: '60' }),
    );
    button('Open note', () => add({ heading: 'Note', x: '220', y: '100' }));
  },
});
