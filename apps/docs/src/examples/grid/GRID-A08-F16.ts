import type { Example } from '../../lib/examples.js';
import { mountColumnDemo, layoutColumns } from './_demo/column-demo.js';

const source =
  "const c = mountColumnDemo(target, {\n  groups: true,\n  columns: layoutColumns({\n    name: { group: 'Person' }, age: { group: 'Person', showWhen: 'open' }, gender: { group: 'Person', showWhen: 'open' },\n    email: { group: 'Contact' }, phone: { group: 'Contact', showWhen: 'open' },\n  }),\n});\nc.demo.button('Toggle Person group', () => c.layout.setGroupOpen('Person', !c.layout.isGroupOpen('Person')));";

export default {
  featureId: 'GRID-A08-F16',
  title: 'Collapsible Header Groups',
  description:
    'Header groups can be expanded or collapsed to show either full detail columns or summary columns. Users can drill into detail only when they need it.',
  expectedBehavior:
    "A chevron button in the group header toggles the group. When collapsed, only the 'closed' and 'always' children are shown. The group width adjusts, and the event fires with the groupId and new state.",
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Option',
      name: "columnDef.showWhen ('open'|'closed'|'always')",
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'columnGroupDef.openByDefault',
      description: 'Specified surface; shown here with the headless kit.',
    },
    {
      kind: 'Option',
      name: 'api.setColumnGroupOpen(groupId, open)',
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
      groups: true,
      columns: layoutColumns({
        name: { group: 'Person' },
        age: { group: 'Person', showWhen: 'open' },
        gender: { group: 'Person', showWhen: 'open' },
        email: { group: 'Contact' },
        phone: { group: 'Contact', showWhen: 'open' },
      }),
    });
    c.demo.button('Toggle Person group', () =>
      c.layout.setGroupOpen('Person', !c.layout.isGroupOpen('Person')),
    );
  },
} satisfies Example;
