import { windowDemo } from '../../lib/window-example.js';

export default windowDemo({
  id: 'WIND-A02-F12',
  title: 'Position memory',
  description:
    'Bounds are stored under a host key, restored later, with a reset and off-screen rescue.',
  expected: 'Move and resize, press Reload window, then Reset.',
  attributes: [['persist-key', 'demo-window']],
  windows: [
    { persistKey: 'warui-docs-window', resizable: true, x: '20', y: '20' },
  ],
  setup: ({ win, stage, add, button }) => {
    button('Reload window', () => {
      stage.querySelector('war-window')?.remove();
      add({
        persistKey: 'warui-docs-window',
        resizable: true,
        x: '20',
        y: '20',
      });
    });
    button('Reset layout', () => {
      (stage.querySelector('war-window') ?? win).resetLayout();
    });
  },
});
