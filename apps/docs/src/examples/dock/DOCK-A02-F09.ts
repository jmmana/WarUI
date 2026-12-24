import { addSlider, addToggle } from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  showLayout,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (size = 1, hitAreaSize = 8): DockNode => ({
  ...split(
    'root',
    'horizontal',
    [1, 1, 1],
    [pane('left', 'Left'), pane('middle', 'Middle'), pane('right', 'Right')],
  ),
  splitters: [
    { size, hitAreaSize },
    { size, hitAreaSize },
  ],
});

export default dockResizeExample(
  'DOCK-A02-F09',
  'Splitter thickness and extended hit area',
  'A 1px line that is easy to grab: the hit area is 8px and takes no room. Its colours and hover delay are tokens.',
  () => layout(),
  {
    setup: ({ s, stage, el }) => {
      const style = s.ownerDocument.createElement('style');
      stage.append(style);
      let size = 1;
      let hit = 8;
      const show = () => showLayout(s, layout(size, hit));
      const panel = { stage, el };
      addSlider(panel, 'Thickness', { min: 0, max: 12, value: 1 }, (value) => {
        size = value;
        show();
      });
      addSlider(panel, 'Hit area', { min: 4, max: 24, value: 8 }, (value) => {
        hit = value;
        show();
      });
      addToggle(panel, 'Show hit area', false, (isOn) => {
        style.textContent = isOn
          ? 'war-dock-manager::part(divider)::after { outline: 1px dashed currentColor; }'
          : '';
      });
      addSlider(
        panel,
        'Hover delay (ms)',
        { min: 0, max: 1000, value: 0 },
        (value) =>
          s.style.setProperty('--war-splitter-hover-delay', `${value}ms`),
      );
      s.style.setProperty('--war-splitter-hover-color', 'rebeccapurple');
    },
    code: '// split: { splitters: [{ size: 1, hitAreaSize: 8 }] }\nwar-dock-manager {\n  --war-splitter-color: gray;\n  --war-splitter-hover-color: rebeccapurple;\n  --war-splitter-hover-delay: 150ms;\n}',
  },
);
