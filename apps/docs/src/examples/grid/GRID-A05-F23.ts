import {
  createModeSwitch,
  evaluateQuery,
  infiniteDataSource,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import type { Person } from './_demo/index.js';
import { requestFromGrid } from './_demo/translator-state.js';
const filters = { name: '', minAge: 0, limit: 100 };

const source = `const sw = createModeSwitch(request, { clientEvaluator, serverDataSource, infiniteDataSource: infiniteDataSource(serverDataSource, 10) });
sw.setMode("server"); // request unchanged, no queryChange
const { consistent } = await sw.compare((r) => r.id);`;

export default {
  featureId: 'GRID-A05-F23',
  title: 'One AST across client, server and infinite modes',
  description:
    'The same request drives the client evaluator, a server source and infinite scroll with identical results.',
  expectedBehavior:
    'Switching modes keeps the request intact and emits no query change. Compare shows matching ID sequences.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'createModeSwitch',
      description: 'Holds the request and the mode separately.',
    },
    {
      kind: 'Function',
      name: 'evaluateQuery',
      description: 'Reference client evaluator with documented collation.',
    },
    {
      kind: 'Function',
      name: 'infiniteDataSource',
      description: 'Page-block loader over any executor.',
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
    const rows = grid.getVisibleRows() as unknown as readonly Person[];
    const get = (row: Person, field: string) =>
      (row as unknown as Record<string, unknown>)[field.toLowerCase()];
    const execute = (r: Parameters<typeof evaluateQuery>[1]) =>
      evaluateQuery(rows, r, { getValue: get });
    let changes = 0;
    const sw = createModeSwitch<Person>(
      requestFromGrid(grid, filters),
      {
        clientEvaluator: execute,
        serverDataSource: execute,
        infiniteDataSource: infiniteDataSource(execute, 7),
      },
      () => {
        changes += 1;
      },
    );
    const modeOut = demo.output('Current mode', 'client', 'Modes');
    const changesOut = demo.output('Query changes', '0', 'Modes');
    const compareOut = demo.output('Compare result', '', 'Modes');
    demo.select(
      'Data mode',
      [
        ['client', 'Client'],
        ['server', 'Server'],
        ['infinite', 'Infinite'],
      ],
      (v) => {
        sw.setMode(v as 'client' | 'server' | 'infinite');
        modeOut.value = sw.getMode();
        changesOut.value = String(changes);
      },
    );
    demo.input('Name contains', { type: 'search' }, (t) => {
      filters.name = t;
      sw.setRequest(requestFromGrid(grid, filters));
      changesOut.value = String(changes);
    });
    demo.button('Compare results across modes', async () => {
      const r = await sw.compare((p) => p.id);
      compareOut.value = r.consistent
        ? `Match (${r.ids.client.length} rows)`
        : 'Different';
    });
  },
} satisfies Example;
