import { toUrlParam, fromUrlParam } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { astFromGrid } from './_demo/query-state.js';

const source = `const r = toUrlParam(ast, { urlEncoding: "base64url", maxUrlLength: 2000 });
const back = fromUrlParam(r.value);`;

export default {
  featureId: 'GRID-A05-F13',
  title: 'URL serialization of query state',
  description:
    'The query is encoded into a URL parameter and decoded with full validation.',
  expectedBehavior:
    'Sorting updates the address field; editing it applies the query or shows an alert and keeps the default view.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'toUrlParam',
      description: 'Encodes the canonical AST and checks maxUrlLength.',
    },
    {
      kind: 'Function',
      name: 'fromUrlParam',
      description: 'Decodes and validates before returning an AST.',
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
    let encoding: 'readable' | 'base64url' = 'readable';
    const address = demo.output('Address bar', '', 'URL');
    const banner = demo.output('Validation banner', '', 'URL');
    banner.setAttribute('role', 'alert');
    const update = () => {
      const r = toUrlParam(astFromGrid(grid), { urlEncoding: encoding });
      address.value = r.ok ? `?q=${r.value}` : `too long (${r.length})`;
    };
    demo.select(
      'Encoding',
      [
        ['readable', 'Readable'],
        ['base64url', 'Compressed base64url'],
      ],
      (v) => {
        encoding = v as typeof encoding;
        update();
      },
    );
    demo.input('Paste parameter', { type: 'text' }, (text) => {
      const r = fromUrlParam(text.replace(/^\?q=/, ''));
      banner.value = r.ok
        ? 'Applied'
        : `Invalid: ${r.issues[0]?.message ?? ''}`;
      if (r.ok) grid.setSort(r.ast.sort);
    });
    grid.on('sortChanged', update);
    update();
  },
} satisfies Example;
