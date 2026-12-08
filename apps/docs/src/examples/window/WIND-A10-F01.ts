import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A10-F01',
  title: 'Plain JavaScript',
  description:
    'A standard custom element with attributes, properties, events and methods, several per page.',
  expected: 'Create one from markup and one from script; both behave the same.',
  attributes: [
    ['open', true],
    ['heading', 'Notes'],
  ],
  windows: [{ open: false }],
  setup: ({ stage, button, log }) => {
    button('From markup', () =>
      stage.insertAdjacentHTML(
        'beforeend',
        '<war-window open boundary="parent" heading="Markup" x="10" y="10" width="220">Attributes only.</war-window>',
      ),
    );
    button('From script', () => {
      const win = stage.ownerDocument.createElement('war-window');
      Object.assign(win, {
        boundary: 'parent',
        heading: 'Script',
        x: '250',
        y: '10',
        width: '220',
        open: true,
      });
      win.addEventListener('war-close', () => log('closed'));
      stage.append(win);
    });
  },
});
