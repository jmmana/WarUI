import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A06-F09',
  title: 'Static markup and hydration',
  description:
    'Declarative markup upgrades in place and restores the saved layout; nothing runs on the server.',
  expected: 'Hydrate the markup: the window appears where it was saved.',
  windows: [{ open: false }],
  setup: ({ stage, button }) => {
    button('Hydrate server markup', () => {
      stage.insertAdjacentHTML(
        'beforeend',
        '<war-window open boundary="parent" heading="From server" persist-key="warui-docs-ssr" width="240" height="140">Rendered as plain markup.</war-window>',
      );
    });
  },
});
