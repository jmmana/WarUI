import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, { columns: layoutColumns({ id: { lockVisible: true } }) });\nconst open = () =>\n  c.menu('Column chooser', c.layout.all().map((x) => ({\n    label: `${x.hidden ? '☐' : '☑'} ${x.header}`,\n    disabled: !!x.lockVisible,\n    run: () => {\n      c.layout.setVisible([x.id], !!x.hidden, 'chooser');\n      open();\n    },\n  })));\nc.demo.button('Choose columns', open);";

export default {
  featureId: 'GRID-A08-F13',
  title: 'Column Chooser Panel',
  description:
    'A built-in panel lists all columns with checkboxes, so end users can manage column visibility without any custom UI. It can be opened from a toolbar button or from the header menu.',
  expectedBehavior:
    'The panel lists columns in their current display order, with checkboxes that reflect visibility. Toggling a checkbox updates the grid live. Columns with lockVisible appear with a disabled checkbox. Escape closes the panel and returns focus to the button that opened it.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'gridOptions.columnChooser',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.openColumnChooser()',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.closeColumnChooser()',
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
      columns: layoutColumns({ id: { lockVisible: true } }),
    });
    const open = () =>
      c.menu(
        'Column chooser',
        c.layout.all().map((x) => ({
          label: `${x.hidden ? '☐' : '☑'} ${x.header}`,
          disabled: !!x.lockVisible,
          run: () => {
            c.layout.setVisible([x.id], !!x.hidden, 'chooser');
            open();
          },
        })),
      );
    c.demo.button('Choose columns', open);
  },
} satisfies Example;
