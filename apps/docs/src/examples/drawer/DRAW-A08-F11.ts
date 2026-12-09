import { drawerDemo } from '../../lib/drawer-example.js';

export default drawerDemo({
  id: 'DRAW-A08-F11',
  title: 'Screen-reader announcements for state changes',
  description: 'announce writes a polite status message.',
  expected: 'The announced text is logged after each change.',
  attributes: [
    ['announce', true],
    ['heading', 'Cart'],
  ],
  setup: (drawer, log) => {
    for (const type of ['war-after-open', 'war-after-close'])
      drawer.addEventListener(type, () => {
        void drawer.updateComplete.then(() =>
          log(
            `announced: ${drawer.shadowRoot?.querySelector('.live')?.textContent}`,
          ),
        );
      });
  },
});
