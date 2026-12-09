import { runInjectionShowcase } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { peopleColumnMap, requestFromGrid } from './_demo/translator-state.js';

const source = `const results = runInjectionShowcase(columnMap, "people", "Name");
// every result.pass === true`;

export default {
  featureId: 'GRID-A05-F18',
  title: 'Injection-resistance showcase',
  description:
    'Hostile payloads stay inert parameters or are rejected by the field allowlist.',
  expectedBehavior:
    'Every payload placed in a value leaves the query text unchanged; payloads in a field name fail with FIELD_UNKNOWN. Every row is marked PASS.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'runInjectionShowcase',
      description:
        'Runs the original payload corpus through SQL, OData and GraphQL translators.',
    },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: '// JavaScript module for Blazor interop\n' + source,
  },
  render(target) {
    const grid = createPeopleGrid(500);
    const demo = mountGridDemo(target, { grid });
    const filters = { name: '', minAge: 0, limit: 25 };
    demo.input('Name contains', { type: 'search' }, (t) => {
      filters.name = t;
      refresh();
    });
    demo.select(
      'Minimum age',
      [
        ['0', 'any'],
        ['30', '30'],
        ['40', '40'],
      ],
      (v) => {
        filters.minAge = Number(v);
        refresh();
      },
    );
    grid.on('sortChanged', () => refresh());
    const result = demo.output('Showcase result', '', 'Payloads');
    const detail = demo.code('Per payload');
    let place = 'value';
    demo.select(
      'Inject into',
      [
        ['value', 'value'],
        ['field', 'field name'],
      ],
      (v) => {
        place = v;
        run();
      },
    );
    function run() {
      const all = runInjectionShowcase(
        peopleColumnMap,
        'people',
        'Name',
      ).filter((r) => r.target === place);
      detail.textContent = all
        .map((r) => `${r.pass ? 'PASS' : 'FAIL'} ${r.id} ${r.detail}`)
        .join('\n');
      result.value = all.every((r) => r.pass)
        ? `PASS (${all.length} payloads)`
        : 'FAIL';
    }
    function refresh() {}
    demo.button('Run', run);
    run();
  },
} satisfies Example;
