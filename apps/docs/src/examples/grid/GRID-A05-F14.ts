import {
  createMemoryViewStorage,
  fromSavedView,
  schemaFingerprint,
  toSavedView,
} from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { astFromGrid } from './_demo/query-state.js';

const source = `const view = toSavedView("Mine", ast, schemaFingerprint(fields));
await storage.save(view);
const loaded = fromSavedView(view, schemaFingerprint(fields), fieldIds);`;

export default {
  featureId: 'GRID-A05-F14',
  title: 'Saved views with versioned envelopes',
  description:
    'Save the current query as a validated, versioned envelope in pluggable storage.',
  expectedBehavior:
    'Saving lists an envelope with its fingerprint. Loading validates it and reports missing fields without changing the view.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'toSavedView',
      description: 'Wraps a canonical AST in an envelope.',
    },
    {
      kind: 'Function',
      name: 'fromSavedView',
      description: 'Validates an imported envelope and reports missing fields.',
    },
    {
      kind: 'Function',
      name: 'createMemoryViewStorage',
      description: 'In-memory storage adapter; nothing leaves the page.',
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
    const ids = ['Id', 'Name', 'Age', 'Company', 'Registered', 'Email'];
    const fp = schemaFingerprint(ids.map((id) => ({ id })));
    const storage = createMemoryViewStorage();
    let n = 0;
    let renamed = false;
    const list = demo.output('Saved views', 'No views', 'Views');
    const result = demo.output('Load result', '', 'Views');
    const json = demo.code('Envelope');
    demo.button('Save current as view', async () => {
      const view = toSavedView(`View ${++n}`, astFromGrid(grid), fp);
      await storage.save(view);
      json.textContent = JSON.stringify(view, null, 2);
      list.value = (await storage.list()).map((v) => v.name).join(', ');
    });
    demo.toggle('Simulate schema change (rename field)', false, (on) => {
      renamed = on;
    });
    demo.button('Load last view', async () => {
      const all = await storage.list();
      const last = all[all.length - 1];
      if (!last) {
        result.value = 'Nothing saved';
        return;
      }
      const current = renamed
        ? ids.map((i) => (i === 'Name' ? 'FullName' : i))
        : ids;
      const r = fromSavedView(
        last,
        schemaFingerprint(current.map((id) => ({ id }))),
        current,
      );
      if (!r.ok) {
        result.value = 'Invalid view';
        return;
      }
      result.value = r.missingFields.length
        ? `Reconcile: ${r.missingFields.map((m) => m.field).join(', ')} missing`
        : r.stale
          ? 'Schema changed'
          : 'Loaded';
      if (!r.missingFields.length) grid.setSort(r.ast.sort);
    });
  },
} satisfies Example;
