import {
  addSelect,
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
  snapIncrement = 8,
  snapIncrementOrigin = 'start',
): DockNode => ({
  ...split(
    'root',
    'horizontal',
    [0.3, 0.4, 0.3],
    [pane('left', 'Left'), pane('middle', 'Middle'), pane('right', 'Right')],
  ),
  snapIncrement,
  snapIncrementOrigin,
});

export default dockResizeExample(
  'DOCK-A02-F15',
  'Grid-increment snapping',
  'Splitters move in steps of the increment, counted from the start or the end; the pane on the other end takes the remainder.',
  () => layout(),
  {
    setup: ({ s, el, stage }) => {
      let increment = 8;
      let origin = 'start';
      const show = () => showLayout(s, layout(increment, origin));
      const panel = { stage, el };
      addSlider(panel, 'Increment', { min: 1, max: 64, value: 8 }, (value) => {
        increment = value;
        show();
      });
      addSelect(panel, 'Origin', ['start', 'end'], (value) => {
        origin = value;
        show();
      });
      const draw = createOverlay(panel, s);
      addToggle(panel, 'Grid overlay', false, (isOn) =>
        draw(
          isOn
            ? [
                {
                  from: 0,
                  to: 1,
                  background: `repeating-linear-gradient(to ${origin === 'end' ? 'left' : 'right'}, rgb(128 128 128 / 40%) 0 1px, transparent 1px ${increment}px)`,
                },
              ]
            : [],
        ),
      );
      const sizes = el('output', '');
      sizes.setAttribute('aria-label', 'Pane sizes');
      stage.append(sizes);
      s.addEventListener('war-resize-end', () => {
        void s.getSizes('root').then((list) => {
          sizes.textContent = list
            .map((item) => `${Math.round(item.pixels)}px`)
            .join(' | ');
        });
      });
    },
    code: "{ type: 'split', snapIncrement: 8, snapIncrementOrigin: 'end' } // default: 'start'",
  },
);
