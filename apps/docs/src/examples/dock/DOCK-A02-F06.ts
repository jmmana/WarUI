import { addToggle, createOverlay } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (minSize = '180px', maxSize = '50%'): DockNode =>
  split(
    'root',
    'horizontal',
    [0.3, 0.4, 0.3],
    [
      pane('left', 'Left'),
      { ...pane('middle', 'Properties'), minSize, maxSize },
      pane('right', 'Right'),
    ],
  );

export default dockResizeExample(
  'DOCK-A02-F06',
  'Minimum and maximum pane sizes',
  'Properties never goes under its minimum nor over its maximum; the splitters stop there.',
  layout,
  {
    setup: ({ s, stage, button, el }) => {
      const field = (label: string, value: string) => {
        const wrapper = el('label', `${label} `);
        const input = el('input', '', { type: 'text' }) as HTMLInputElement;
        input.value = value;
        wrapper.append(input);
        stage.append(wrapper);
        return input;
      };
      const min = field('minSize', '180px');
      const max = field('maxSize', '50%');
      button('Apply limits', () => showLayout(s, layout(min.value, max.value)));
      button('Narrow container', () => (s.style.inlineSize = '200px'));
      const panel = { stage, el };
      const draw = createOverlay(panel, s);
      let isShown = false;
      const show = () => {
        const bars = s.shadowRoot?.querySelectorAll('[role=separator]') ?? [];
        draw(
          isShown
            ? [...bars].map((bar) => ({
                from: Number(bar.getAttribute('aria-valuemin')) / 100,
                to: Number(bar.getAttribute('aria-valuemax')) / 100,
              }))
            : [],
        );
      };
      addToggle(panel, 'Show constraint overlay', false, (isOn) => {
        isShown = isOn;
        show();
      });
      s.addEventListener('war-resize-end', show);
      button('Clip instead of scroll', () => {
        const root = layout(min.value, max.value);
        showLayout(s, { ...root, minOverflow: 'clip' });
      });
    },
    code: "// on a child of a split\n{ type: 'tabs', minSize: '180px', maxSize: '50%' }\n// on the split, when the minimums do not fit\n{ type: 'split', minOverflow: 'clip' } // default: 'scroll'",
  },
);
