import { queryHash, isEquivalent } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { astFromGrid } from './_demo/query-state.js';

const source = `const same = isEquivalent(a, b);
const key = queryHash(a); // SHA-256 of canonical JSON`;

export default {
  featureId: 'GRID-A05-F12',
  title: 'Canonical form and stable query hash',
  description:
    'Two equivalent queries share one SHA-256 hash after canonicalization.',
  expectedBehavior:
    'Sorting the grid changes the hash; the same state typed in a different filter case or whitespace form keeps matching when canonicalize is on.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'canonicalize',
      description: 'Returns the idempotent canonical AST.',
    },
    {
      kind: 'Function',
      name: 'queryHash',
      description: 'Stable SHA-256 hex of the canonical AST.',
    },
    {
      kind: 'Function',
      name: 'isEquivalent',
      description: 'True when two ASTs share a canonical form.',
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
    let canon = true;
    let filter = '';
    const a = demo.output('Hash A', '', 'Query hash');
    const b = demo.output('Hash B', '', 'Query hash');
    const verdict = demo.output('Equivalence', '', 'Query hash');
    const update = () => {
      const x = astFromGrid(grid, { columnId: 'Name', text: filter });
      const y = {
        ...x,
        sort: x.sort.map((s) => ({ ...s })),
        page: { ...x.page, offset: 0 },
      };
      a.value = queryHash(x, { canonicalize: canon });
      b.value = queryHash(canon ? y : { ...y, sort: [] }, {
        canonicalize: canon,
      });
      verdict.value = isEquivalent(x, y) ? 'Equivalent' : 'Different';
    };
    demo.toggle('Canonicalize before hash', true, (on) => {
      canon = on;
      update();
    });
    demo.input('Filter', { type: 'search' }, (t) => {
      filter = t;
      update();
    });
    grid.on('sortChanged', update);
    update();
  },
} satisfies Example;
