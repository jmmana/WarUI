import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A04-F02',
  title: 'Custom header buttons',
  description:
    'Extra actions in the title bar with horizontal overflow; they never start a drag.',
  expected: 'Press pin or settings and read the log.',
  windows: [
    {
      width: '320',
      content:
        '<button slot="actions" aria-label="Favourite">★</button><button slot="actions" aria-label="Settings">⚙</button><button slot="actions" aria-label="Share">⤴</button><button slot="actions" aria-label="Refresh">↻</button><p>Actions scroll when they do not fit.</p>',
    },
  ],
  setup: ({ win, log }) => {
    for (const action of win.querySelectorAll('[slot=actions]'))
      action.addEventListener('click', () =>
        log(`${action.getAttribute('aria-label')} pressed`),
      );
  },
});
