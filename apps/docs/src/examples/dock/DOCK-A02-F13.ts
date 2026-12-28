import { addStepFields } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  split,
} from '../../lib/dock-resize-example.js';

const layout = () =>
  split(
    'root',
    'horizontal',
    [0.3, 0.7],
    [
      pane('files', 'Files'),
      split(
        'right',
        'vertical',
        [0.6, 0.4],
        [pane('editor', 'Editor'), pane('terminal', 'Terminal')],
      ),
    ],
  );

export default dockResizeExample(
  'DOCK-A02-F13',
  'Keyboard resizing of focused splitters',
  'Tab to a splitter: arrows move it one step, Shift and arrows a large step, Home and End go to the limits.',
  layout,
  {
    setup: ({ s, stage, button, el }) => {
      addStepFields({ stage, el }, s);
      const legend = el(
        'p',
        'Left and Right: splitters between columns. Up and Down: between rows. Home and End: limits.',
      );
      stage.append(legend);
      button('Show key legend', () => {
        legend.hidden = !legend.hidden;
      });
    },
    code: 's.keyboardStep = 2; // percent of the split per arrow key\ns.keyboardLargeStep = 20; // with Shift',
  },
);
