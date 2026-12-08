import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, {\n  columns: layoutColumns({ name: { tags: ['Identity'] }, age: { tags: ['Identity'] }, email: { tags: ['Contact'] }, phone: { tags: ['Contact'] }, balance: { tags: ['Money'] } }),\n});\nconst open = () =>\n  c.menu('Columns by tag', c.layout.chooserSections(['Identity', 'Contact', 'Money']).flatMap((section) => [\n    { label: section.tag, disabled: true, run: () => {} },\n    ...section.columns.map((x) => ({\n      label: `${x.hidden ? '☐' : '☑'} ${x.header}`,\n      run: () => {\n        c.layout.setVisible([x.id], !!x.hidden, 'chooser');\n        open();\n      },\n    })),\n  ]));\nc.demo.button('Choose columns', open);";

export default {
  featureId: 'GRID-A08-F32',
  title: 'Tag-grouped column picker',
  description:
    'The existing chooser can organize entries with application-defined tags or regions. Multi-tag columns share one visibility state across their entries.',
  expectedBehavior:
    'Groups appear in configured order with untagged items in their configured group.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnTags',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'chooserGroupBy',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'untaggedGroup',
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
        name: { tags: ['Identity'] },
        age: { tags: ['Identity'] },
        email: { tags: ['Contact'] },
        phone: { tags: ['Contact'] },
        balance: { tags: ['Money'] },
      }),
    });
    const open = () =>
      c.menu(
        'Columns by tag',
        c.layout
          .chooserSections(['Identity', 'Contact', 'Money'])
          .flatMap((section) => [
            { label: section.tag, disabled: true, run: () => {} },
            ...section.columns.map((x) => ({
              label: `${x.hidden ? '☐' : '☑'} ${x.header}`,
              run: () => {
                c.layout.setVisible([x.id], !!x.hidden, 'chooser');
                open();
              },
            })),
          ]),
      );
    c.demo.button('Choose columns', open);
  },
} satisfies Example;
