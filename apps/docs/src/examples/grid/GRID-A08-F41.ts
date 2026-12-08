import type { Example } from '../../lib/examples.js';
import { mountColumnDemo } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target);\nconst column = c.picker('Column');\nconst source = c.demo.output('Width source', '', 'Provenance');\nc.after(() => (source.textContent = c.layout.all().slice(0, 5).map((x) => `${x.id}: ${x.widthSource ?? 'definition'}`).join(', ')));\nc.demo.button('Set width by user', () => c.layout.resize(column.value, 240, 'pointer'));\nc.demo.button('Remeasure columns', () => c.layout.remeasure(c.textWidth));\nc.demo.button('Reset column width', () => c.layout.resetWidth(column.value));";

export default {
  featureId: 'GRID-A08-F41',
  title: 'Width provenance and selective remeasurement',
  description:
    'Controlled width state records whether each value is user-resized or automatically measured. Automatic measurement can refresh just its own widths.',
  expectedBehavior:
    'Updating values remeasures auto widths and preserves user widths.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: 'columnWidths',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'widthSource',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'remeasureColumns()',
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
    const column = c.picker('Column');
    const source = c.demo.output('Width source', '', 'Provenance');
    c.after(
      () =>
        (source.textContent = c.layout
          .all()
          .slice(0, 5)
          .map((x) => `${x.id}: ${x.widthSource ?? 'definition'}`)
          .join(', ')),
    );
    c.demo.button('Set width by user', () =>
      c.layout.resize(column.value, 240, 'pointer'),
    );
    c.demo.button('Remeasure columns', () => c.layout.remeasure(c.textWidth));
    c.demo.button('Reset column width', () =>
      c.layout.resetWidth(column.value),
    );
  },
} satisfies Example;
