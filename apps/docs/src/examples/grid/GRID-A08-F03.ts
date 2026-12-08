import type { Example } from '../../lib/examples.js';
import { measureColumnWidth } from '@warlockcode/warui-core';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nlet skipHeader = false;\nc.demo.toggle('Skip header', false, (on) => (skipHeader = on));\nconst width = (id: string) =>\n  skipHeader ? measureColumnWidth(c.rows.slice(0, 100).map((r) => String(r[id as 'name']).length)) : c.textWidth(id);\nc.demo.button('Autosize all columns', () => c.layout.autosize(c.layout.visible().map((x) => x.id), width));\nc.demo.button('Reset columns', () => c.layout.reset());";

export default {
  featureId: 'GRID-A08-F03',
  title: 'Autosize All Columns Programmatically',
  description:
    'A method sizes every column, or a chosen subset, to its content in one pass. Applications can call it after data loads so first-time viewers get sensible widths.',
  expectedBehavior:
    'All targeted columns resize in a single layout pass. One batched columnResized event fires, listing every affected column. Columns that are not targeted keep their widths.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'api.autosizeColumns(columnIds?, options?)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.autosizeAllColumns(options?)',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'options.skipHeader',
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
    const c = mountColumnDemo(target);
    let skipHeader = false;
    c.demo.toggle('Skip header', false, (on) => (skipHeader = on));
    const width = (id: string) =>
      skipHeader
        ? measureColumnWidth(
            c.rows.slice(0, 100).map((r) => String(r[id as 'name']).length),
          )
        : c.textWidth(id);
    c.demo.button('Autosize all columns', () =>
      c.layout.autosize(
        c.layout.visible().map((x) => x.id),
        width,
      ),
    );
    c.demo.button('Reset columns', () => c.layout.reset());
  },
} satisfies Example;
