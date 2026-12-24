import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (fixed = true, disabled = false): DockNode => ({
  ...split(
    'root',
    'vertical',
    [0.6, 0.3, 0.1],
    [
      pane('main', 'Main'),
      pane('log', 'Log'),
      { ...pane('status', 'Status'), size: '60px', fixed },
    ],
  ),
  splitters: [{ disabled, focusableWhenDisabled: true }],
});

export default dockResizeExample(
  'DOCK-A02-F07',
  'Fixed-size and non-resizable panes',
  'Status keeps its 60px and its splitter is disabled. A disabled splitter is announced, not moved.',
  () => layout(),
  {
    setup: ({ s, button }) => {
      let fixed = true;
      let disabled = false;
      const show = () => showLayout(s, layout(fixed, disabled));
      button('Toggle fixed status', () => {
        fixed = !fixed;
        show();
      });
      button('Toggle first splitter', () => {
        disabled = !disabled;
        show();
      });
    },
    code: "{ type: 'tabs', size: '60px', fixed: true } // or resizable: false\n{ type: 'split', splitters: [{ disabled: true, focusableWhenDisabled: true }] }",
  },
);
