import {
  addField,
  addSelect,
  addWidthSlider,
} from '../../lib/dock-resize-controls.js';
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
      let unit = '%';
      const names = ['Left', 'Middle', 'Right'];
      const weights = [1, 2, 1];
      const read = () => {
        const sizes = s.getLayout()?.root['sizes'] as number[] | undefined;
        readout.textContent =
          unit === '%' || !sizes
            ? formatShares(s)
            : names
                .map((name, i) => `${name} ${((sizes[i] ?? 0) * 4).toFixed(2)}`)
                .join(' | ');
      };
      const panel = { stage, el };
      addWidthSlider(panel, s);
      names.forEach((name, i) =>
        addField(panel, `${name} weight`, String(weights[i]), async (value) => {
          weights[i] = Math.max(0, Number(value) || 0);
          if (weights.some((weight) => weight > 0))
            await s.setSizes('root', weights);
          read();
        }),
      );
      addSelect(panel, 'Display unit', ['%', 'weight'], (value) => {
        unit = value;
        read();
      });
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
