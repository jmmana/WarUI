import {
  addField,
  addSlider,
  addToggle,
  createOverlay,
} from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (
  snapThreshold = 12,
  snapPoints = ['25%', '50%', '75%'],
): DockNode => ({
  ...split(
    'root',
    'horizontal',
    [0.4, 0.6],
    [pane('left', 'Left'), pane('right', 'Right')],
  ),
  snapPoints,
  snapThreshold,
});

export default dockResizeExample(
  'DOCK-A02-F14',
  'Splitter snap points',
  'Near 25%, 50% or 75% the splitter locks and is outlined. Hold Alt to pass; PageUp and PageDown jump between points.',
  () => layout(),
  {
    setup: ({ s, stage, el, log }) => {
      let threshold = 12;
      let points = ['25%', '50%', '75%'];
      let isTicked = true;
      let isBypassed = false;
      const panel = { stage, el };
      const draw = createOverlay(panel, s);
      const tick = (at = -1) =>
        draw(
          (isTicked ? points : []).map((point) => {
            const share = parseFloat(point) / 100;
            return {
              from: share,
              to: share,
              background:
                Math.abs(share - at) < 0.001 ? 'rebeccapurple' : 'gray',
            };
          }),
        );
      const show = () => {
        showLayout(s, layout(isBypassed ? 0 : threshold, points));
        void s.updateComplete.then(() => tick());
      };
      addField(panel, 'Snap points', points.join(', '), (value) => {
        points = value.split(',').map((point) => point.trim());
        show();
      });
      addSlider(panel, 'Threshold', { min: 0, max: 40, value: 12 }, (value) => {
        threshold = value;
        show();
      });
      addToggle(panel, 'Show ticks', true, (isOn) => {
        isTicked = isOn;
        tick();
      });
      // The same as holding Alt: no point is near enough to catch.
      addToggle(panel, 'Bypass snapping', false, (isOn) => {
        isBypassed = isOn;
        show();
      });
      stage.append(el('p', 'Hold Alt while dragging to bypass snapping.'));
      void s.updateComplete.then(() => tick());
      s.addEventListener('war-snap', (event) =>
        tick((event as CustomEvent<{ share: number }>).detail.share),
      );
      s.addEventListener('war-snap', (event) => {
        const { detail } = event as CustomEvent<{ share: number }>;
        log(`war-snap ${Math.round(detail.share * 100)}%`);
      });
    },
    code: "{ type: 'split', snapPoints: ['25%', '50%', '240px'], snapThreshold: 12 }",
  },
);
