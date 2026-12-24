import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (overflowMode: string, restoreOnReverse = false): DockNode => ({
  ...split(
    'root',
    'horizontal',
    [1, 1, 1, 1],
    [1, 2, 3, 4].map((i) => ({ ...pane(`p${i}`, `Pane ${i}`), minSize: 100 })),
  ),
  overflowMode,
  restoreOnReverse,
});

export default dockResizeExample(
  'DOCK-A02-F18',
  'Cascading push of neighbouring splitters',
  'In push mode a drag past a neighbour minimum takes space from the next pane, then the one after.',
  () => layout('push'),
  {
    setup: ({ s, button, log }) => {
      button('Mode stop', () => showLayout(s, layout('stop')));
      button('Mode push', () => showLayout(s, layout('push')));
      button('Push and restore on reverse', () =>
        showLayout(s, layout('push', true)),
      );
      s.addEventListener('war-resize-end', (event) => {
        const { detail } = event as CustomEvent<{ pushed: number[] }>;
        log(
          `pushed panes: ${detail.pushed.map((i) => i + 1).join(', ') || 'none'}`,
        );
      });
    },
    code: "{ type: 'split', overflowMode: 'push', restoreOnReverse: true } // default: 'stop'\n// event.detail.pushed lists the pushed panes",
  },
);
