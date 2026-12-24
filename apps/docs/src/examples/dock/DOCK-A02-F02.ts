import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (): DockNode =>
  split(
    'root',
    'vertical',
    [0.65, 0.35],
    [pane('editor', 'Editor'), pane('terminal', 'Terminal')],
  );

export default dockResizeExample(
  'DOCK-A02-F02',
  'Vertical split orientation',
  'The splitter runs across and moves up and down. Changing the orientation keeps the shares.',
  layout,
  {
    setup: ({ s, button }) => {
      button('Toggle orientation', () => {
        const next = s.getLayout();
        if (!next) return;
        next.root['orientation'] =
          next.root['orientation'] === 'vertical' ? 'horizontal' : 'vertical';
        s.layout = next;
      });
      button('Reset layout', () => showLayout(s, layout()));
    },
    code: "const next = s.getLayout();\nnext.root.orientation = next.root.orientation === 'vertical' ? 'horizontal' : 'vertical';\ns.layout = next; // the sizes are kept",
  },
);
