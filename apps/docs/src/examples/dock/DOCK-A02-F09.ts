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
    setup: ({ s, stage, button }) => {
      const style = s.ownerDocument.createElement('style');
      stage.append(style);
      let size = 1;
      let hit = 8;
      const show = () => showLayout(s, layout(size, hit));
      for (const value of [0, 1, 6, 12])
        button(`Thickness ${value}px`, () => {
          size = value;
          show();
        });
      for (const value of [4, 8, 24])
        button(`Hit area ${value}px`, () => {
          hit = value;
          show();
        });
      let isShown = false;
      button('Show hit area', () => {
        isShown = !isShown;
        style.textContent = isShown
          ? 'war-dock-manager::part(divider)::after { outline: 1px dashed currentColor; }'
          : '';
      });
      for (const delay of ['0ms', '500ms'])
        button(`Hover delay ${delay}`, () =>
          s.style.setProperty('--war-splitter-hover-delay', delay),
        );
      s.style.setProperty('--war-splitter-hover-color', 'rebeccapurple');
    },
    code: '// split: { splitters: [{ size: 1, hitAreaSize: 8 }] }\nwar-dock-manager {\n  --war-splitter-color: gray;\n  --war-splitter-hover-color: rebeccapurple;\n  --war-splitter-hover-delay: 150ms;\n}',
  },
);
