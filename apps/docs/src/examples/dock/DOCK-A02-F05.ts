import {
  addField,
  addSelect,
  addWidthSlider,
} from '../../lib/dock-resize-controls.js';
import {
  dockResizeExample,
  pane,
  split,
  type DockNode,
} from '../../lib/dock-resize-example.js';

const layout = (): DockNode =>
  split(
    'root',
    'horizontal',
    [0.34, 0.4, 0.26],
    [
      { ...pane('tools', 'Tools'), size: '240px' },
      pane('content', 'Content'),
      pane('preview', 'Preview'),
    ],
  );

export default dockResizeExample(
  'DOCK-A02-F05',
  'Pixel and mixed pixel and proportional sizing',
  'Tools keeps 240px when the container changes; Content and Preview share the rest.',
  layout,
  {
    setup: ({ s, stage, button, el }) => {
      const sizes = el('pre', '');
      sizes.setAttribute('aria-label', 'getSizes result');
      const read = async () => {
        sizes.textContent = (await s.getSizes('root'))
          .map((item) => `${item.size} = ${Math.round(item.pixels)}px`)
          .join('\n');
      };
      s.addEventListener('war-resize-end', () => void read());
      const panel = { stage, el };
      addWidthSlider(panel, s);
      const units = ['px', '%', '%'];
      const values = ['240', '60', '40'];
      const apply = async () => {
        await s.setSizes(
          'root',
          values.map((value, i) => `${Number(value) || 0}${units[i]}`),
        );
        await read();
      };
      ['Tools', 'Content', 'Preview'].forEach((name, i) => {
        const select = addSelect(panel, `${name} unit`, ['px', '%'], (unit) => {
          units[i] = unit;
          return apply();
        });
        select.value = units[i]!;
        addField(panel, `${name} size`, values[i]!, (value) => {
          values[i] = value;
          return apply();
        });
      });
      for (const width of [500, 700, 900])
        button(`Width ${width}px`, async () => {
          s.style.inlineSize = `${width}px`;
          await read();
        });
      button('Tools to 160px', async () => {
        await s.setSizes('root', ['160px', '60%', '40%']);
        await read();
      });
      button('Read sizes', read);
      stage.append(sizes);
    },
    code: "// a child of a split with size: '240px' keeps its pixels\nconsole.log(await s.getSizes('root'));\nawait s.setSizes('root', ['160px', '60%', '40%']);",
  },
);
