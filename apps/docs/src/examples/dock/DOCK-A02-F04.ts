import {
  dockResizeExample,
  formatShares,
  pane,
  split,
} from '../../lib/dock-resize-example.js';

const layout = () =>
  split(
    'root',
    'horizontal',
    [1, 2, 1],
    [pane('left', 'Left'), pane('middle', 'Middle'), pane('right', 'Right')],
  );

export default dockResizeExample(
  'DOCK-A02-F04',
  'Proportional sizing with weights',
  'The panes keep the ratio 1:2:1 at any width; a drag stores the new ratio.',
  layout,
  {
    setup: ({ s, stage, button, el }) => {
      const readout = el('output', 'Left 25.0% | Middle 50.0% | Right 25.0%');
      readout.setAttribute('aria-label', 'Pane sizes');
      const read = () => (readout.textContent = formatShares(s));
      s.addEventListener('war-resize-end', read);
      for (const width of [300, 700, 1200])
        button(`Width ${width}px`, () => (s.style.inlineSize = `${width}px`));
      button('Weights 1:1:1', async () => {
        await s.setSizes('root', [1, 1, 1]);
        read();
      });
      button('Percent 30, 30, 30', async () => {
        await s.setSizes('root', ['30%', '30%', '30%']);
        read();
      });
      stage.append(readout);
    },
    code: "// weights or percents; they are scaled to fill the split\nawait s.setSizes('root', [1, 2, 1]);",
  },
);
