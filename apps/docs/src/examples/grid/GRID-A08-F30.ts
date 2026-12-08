import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, { columns: layoutColumns({ id: { pinned: 'left' }, name: { pinned: 'left', minWidth: 80, maxWidth: 320 } }) });\nconst width = c.demo.output('Pinned region width', '', 'Splitter');\nc.after(() => (width.textContent = String(c.layout.visible().filter((x) => x.pinned === 'left').reduce((a, x) => a + x.width, 0))));\nc.demo.input('Pinned region splitter', { type: 'range', min: '100', max: '500', value: '242' }, (v) => {\n  c.layout.resize('name', Number(v) - c.layout.get('id').width);\n});\nlet collapsed = false;\nc.demo.button('Collapse region', () => {\n  collapsed = !collapsed;\n  c.layout.setVisible(['name'], !collapsed);\n});";

export default {
  featureId: 'GRID-A08-F30',
  title: 'Resizable pinned-region splitter',
  description:
    'A separator adjusts the available width of a pinned region and can collapse or restore it. The region retains its columns and previous width while collapsed.',
  expectedBehavior:
    'Dragging clamps the pinned width to the configured bounds.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'pinnedRegionSplitter',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'regionCollapsed',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'setPinnedRegionWidth()',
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
    const c = mountColumnDemo(target, {
      columns: layoutColumns({
        id: { pinned: 'left' },
        name: { pinned: 'left', minWidth: 80, maxWidth: 320 },
      }),
    });
    const width = c.demo.output('Pinned region width', '', 'Splitter');
    c.after(
      () =>
        (width.textContent = String(
          c.layout
            .visible()
            .filter((x) => x.pinned === 'left')
            .reduce((a, x) => a + x.width, 0),
        )),
    );
    c.demo.input(
      'Pinned region splitter',
      { type: 'range', min: '100', max: '500', value: '242' },
      (v) => {
        c.layout.resize('name', Number(v) - c.layout.get('id').width);
      },
    );
    let collapsed = false;
    c.demo.button('Collapse region', () => {
      collapsed = !collapsed;
      c.layout.setVisible(['name'], !collapsed);
    });
  },
} satisfies Example;
