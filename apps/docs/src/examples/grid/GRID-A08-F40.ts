import type { Example } from '../../lib/examples.js';
import { resolveTrackWidths } from '@warlockcode/warui-core';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, { columns: layoutColumns().slice(0, 4) });\nconst tracks = c.demo.input('Track widths', { value: '80px, 2fr, 1fr, minmax(120px, 20%)' }, () => {});\nconst status = c.demo.output('Track status', '', 'Tracks');\nc.demo.select('Container width', [['700', '700px'], ['1000', '1000px']], () => apply());\nconst apply = () => {\n  const select = c.demo.toolbar.querySelector('select')!;\n  try {\n    const widths = resolveTrackWidths(tracks.value.split(/,(?![^(]*\\))/), Number(select.value));\n    c.layout.applyState(c.layout.all().map((x, i) => ({ id: x.id, width: widths[i] ?? x.width })));\n    status.textContent = widths.join(', ');\n  } catch (error) {\n    status.textContent = (error as Error).message;\n  }\n};\nc.demo.button('Apply tracks', apply);";

export default {
  featureId: 'GRID-A08-F40',
  title: 'CSS track sizing for columns',
  description:
    'A width descriptor can use supported CSS grid track syntax and resolve to measured pixels for scroll geometry. Invalid descriptors fall back to the configured default.',
  expectedBehavior:
    'Track values resolve to expected widths when the container changes.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnTrackWidth',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'validateTrackWidth()',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'getResolvedColumnWidth()',
      description: 'Specified surface; shown here with the headless kit.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript interop module\n' + source,
  },
  render(target) {
    const c = mountColumnDemo(target, { columns: layoutColumns().slice(0, 4) });
    const tracks = c.demo.input(
      'Track widths',
      { value: '80px, 2fr, 1fr, minmax(120px, 20%)' },
      () => {},
    );
    const status = c.demo.output('Track status', '', 'Tracks');
    c.demo.select(
      'Container width',
      [
        ['700', '700px'],
        ['1000', '1000px'],
      ],
      () => apply(),
    );
    const apply = () => {
      const select = c.demo.toolbar.querySelector('select')!;
      try {
        const widths = resolveTrackWidths(
          tracks.value.split(/,(?![^(]*\))/),
          Number(select.value),
        );
        c.layout.applyState(
          c.layout
            .all()
            .map((x, i) => ({ id: x.id, width: widths[i] ?? x.width })),
        );
        status.textContent = widths.join(', ');
      } catch (error) {
        status.textContent = (error as Error).message;
      }
    };
    c.demo.button('Apply tracks', apply);
  },
} satisfies Example;
