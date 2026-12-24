import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (first?: string): DockNode => ({
  ...split(
    'root',
    'horizontal',
    [0.4, 0.2, 0.25, 0.15],
    [1, 2, 3, 4].map((i) => pane(`p${i}`, `Pane ${i}`)),
  ),
  splitters: first ? [{ doubleClickAction: first }] : [],
});

export default dockResizeExample(
  'DOCK-A02-F23',
  'Configurable splitter double-click action',
  'Double-click a splitter, or press Enter on it: equalize all panes, reset its two neighbours, or nothing.',
  () => layout(),
  {
    setup: ({ s, button, log }) => {
      s.doubleClickAction = 'equalize';
      for (const action of ['equalize', 'reset', 'none'] as const)
        button(`Action ${action}`, () => {
          s.doubleClickAction = action;
        });
      button('First splitter always resets', () =>
        showLayout(s, layout('reset')),
      );
      s.addEventListener('war-splitter-dblclick', (event) => {
        const { detail } = event as CustomEvent<{ action: string }>;
        log(`war-splitter-dblclick ${detail.action}`);
      });
    },
    code: "s.doubleClickAction = 'equalize'; // 'collapse' (default), 'reset', 'none'\n// per splitter, and it wins: { splitters: [{ doubleClickAction: 'reset' }] }\n// event.preventDefault() on war-splitter-dblclick stops the action",
  },
);
