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
    setup: ({ s, button }) => {
      button('Immediate', () => showLayout(s, layout('immediate')));
      for (const delay of [300, 600])
        button(`Long press ${delay}ms`, () =>
          showLayout(s, layout('longPress', delay)),
        );
      for (const size of [24, 48])
        button(`Touch area ${size}px`, () =>
          showLayout(s, layout('longPress', 300, size)),
        );
    },
    code: "{ splitters: [{ touchActivation: 'longPress', longPressDelay: 300, touchHitAreaSize: 32 }] }\n// defaults: 'immediate', 400ms, 24px on coarse pointers",
  },
);
