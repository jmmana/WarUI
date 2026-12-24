import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (top = 'live', bottom = 'ghost'): DockNode =>
  split(
    'root',
    'vertical',
    [0.5, 0.5],
    [
      {
        ...split(
          'live',
          'horizontal',
          [0.5, 0.5],
          [pane('a', 'Top left'), pane('b', 'Top right')],
        ),
        resizeMode: top,
      },
      {
        ...split(
          'ghost',
          'horizontal',
          [0.5, 0.5],
          [pane('c', 'Bottom left'), pane('d', 'Bottom right')],
        ),
        resizeMode: bottom,
      },
    ],
  );

export default dockResizeExample(
  'DOCK-A02-F10',
  'Live and ghost resize modes',
  'The upper panes follow the drag. The lower ones show a line and resize once, on release. Keys always resize at once.',
  () => layout(),
  {
    setup: ({ s, button, log }) => {
      button('Both live', () => showLayout(s, layout('live', 'live')));
      button('Both ghost', () => showLayout(s, layout('ghost', 'ghost')));
      button('Live above, ghost below', () => showLayout(s, layout()));
      s.addEventListener('war-resize-end', (event) => {
        const { detail } = event as CustomEvent<{ splitId: string }>;
        log(`war-resize-end ${detail.splitId}`);
      });
    },
    code: "{ type: 'split', resizeMode: 'ghost' } // default: 'live'\n// in ghost mode war-resize has isPreview: true\nwar-dock-manager { --war-splitter-ghost-color: royalblue; }",
  },
);
