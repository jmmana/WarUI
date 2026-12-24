import { addToggle } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (fixed = [false, false, true], disabled = false): DockNode => ({
  ...split(
    'root',
    'vertical',
    [0.6, 0.3, 0.1],
    [
      { ...pane('main', 'Main'), fixed: fixed[0] },
      { ...pane('log', 'Log'), fixed: fixed[1] },
      { ...pane('status', 'Status'), size: '60px', fixed: fixed[2] },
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
    setup: ({ s, stage, el }) => {
      const fixed = [false, false, true];
      let disabled = false;
      const show = () => showLayout(s, layout(fixed, disabled));
      ['Main', 'Log', 'Status'].forEach((name, i) =>
        addToggle({ stage, el }, `${name} fixed`, fixed[i]!, (isOn) => {
          fixed[i] = isOn;
          show();
        }),
      );
      addToggle({ stage, el }, 'Disable first splitter', false, (isOn) => {
        disabled = isOn;
        show();
      });
    },
    code: "{ type: 'tabs', size: '60px', fixed: true } // or resizable: false\n{ type: 'split', splitters: [{ disabled: true, focusableWhenDisabled: true }] }",
  },
);
