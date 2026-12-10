import { warDockExample } from '../../lib/dock-example.js';

export default warDockExample(
  'DOCK-A16-F13',
  'State hooks for styling',
  'The active tab, the dragged tab, the maximised group and the drop zone expose data attributes.',
  {
    setup: ({ s, log, button }) => {
      button('Read hooks', () =>
        log(
          Array.from(s.shadowRoot?.querySelectorAll('[data-active]') ?? [])
            .map((n) => n.getAttribute('data-tab') ?? n.className)
            .join(', '),
        ),
      );
    },
    code: "button('Read hooks', () => log(Array.from(s.shadowRoot?.querySelectorAll('[data-active]') ?? []).map((n) => n.getAttribute('data-tab') ?? n.className).join(', ')));",
  },
);
