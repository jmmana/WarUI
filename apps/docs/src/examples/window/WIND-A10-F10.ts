import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A10-F10',
  title: 'Containers and prefixes',
  description:
    'Windows render into a chosen container and can be registered under another prefix for micro-frontends.',
  expected: 'Create an acme-window inside this stage.',
  windows: [{ open: false }],
  setup: ({ stage, button, log }) => {
    button('Register and create', async () => {
      const { registerWarWindow } = await import('@warlockcode/warui');
      const tag = registerWarWindow('acme');
      const win = stage.ownerDocument.createElement(
        tag,
      ) as HTMLElementTagNameMap['war-window'];
      Object.assign(win, { boundary: 'parent', heading: tag, open: true });
      stage.append(win);
      log(`created <${tag}>`);
    });
    button('Remove', () => stage.querySelector('acme-window')?.remove());
  },
});
