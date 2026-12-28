import { addSelect, addSlider } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (
  touchActivation = 'longPress',
  longPressDelay = 300,
  touchHitAreaSize = 32,
): DockNode => ({
  ...split(
    'root',
    'horizontal',
    [0.5, 0.5],
    [pane('left', 'Left'), pane('right', 'Right')],
  ),
  splitters: [{ touchActivation, longPressDelay, touchHitAreaSize }],
});

export default dockResizeExample(
  'DOCK-A02-F22',
  'Touch and pen resizing',
  'With a finger, press and hold 300ms, then drag; a quick swipe scrolls. Try it on a tablet or in the device mode of the browser.',
  () => layout(),
  {
    setup: ({ s, stage, el }) => {
      let mode = 'longPress';
      let delay = 300;
      let size = 32;
      const show = () => showLayout(s, layout(mode, delay, size));
      const panel = { stage, el };
      stage.append(
        el('p', 'Touch: use a tablet, or the device mode of the browser.'),
      );
      addSelect(panel, 'Activation', ['longPress', 'immediate'], (value) => {
        mode = value;
        show();
      });
      addSlider(
        panel,
        'Long-press delay (ms)',
        { min: 100, max: 1000, value: 300 },
        (value) => {
          delay = value;
          show();
        },
      );
      addSlider(
        panel,
        'Touch hit area',
        { min: 24, max: 64, value: 32 },
        (value) => {
          size = value;
          show();
        },
      );
    },
    code: "{ splitters: [{ touchActivation: 'longPress', longPressDelay: 300, touchHitAreaSize: 32 }] }\n// defaults: 'immediate', 400ms, 24px on coarse pointers",
  },
);
