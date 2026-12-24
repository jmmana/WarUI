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
    setup: ({ s, button, log }) => {
      for (const value of [4, 12, 32])
        button(`Threshold ${value}px`, () => showLayout(s, layout(value)));
      button('Points at thirds', () =>
        showLayout(s, layout(12, ['33.33%', '66.67%'])),
      );
      s.addEventListener('war-snap', (event) => {
        const { detail } = event as CustomEvent<{ share: number }>;
        log(`war-snap ${Math.round(detail.share * 100)}%`);
      });
    },
    code: "{ type: 'split', snapPoints: ['25%', '50%', '240px'], snapThreshold: 12 }",
  },
);
