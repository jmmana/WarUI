import { checkAstVersion, rowsAfterRefusal } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPeopleGrid, mountGridDemo } from './_demo/index.js';
import { astFromGrid } from './_demo/query-state.js';

const source = `const check = checkAstVersion(input, [1]);
if (!check.ok) rows = rowsAfterRefusal(previousRows, "clear");`;

export default {
  featureId: 'GRID-A05-F16',
  title: 'Forward-version and unknown-node handling',
  description:
    'A newer version or unknown node is refused (fail closed) and rows are never shown under a partial filter.',
  expectedBehavior:
    'A version mismatch shows an alert with the supported range and clears the rows; the filter is never weakened.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Function',
      name: 'checkAstVersion',
      description: 'Fail-closed version and node gate with supportedVersions.',
    },
    {
      kind: 'Function',
      name: 'rowsAfterRefusal',
      description: 'Keeps or clears rows after a refusal.',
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
    let version = 1;
    let inject = false;
    const alert = demo.output('Refusal', 'Accepted', 'Server');
    alert.setAttribute('role', 'alert');
    const send = () => {
      const input = {
        ...astFromGrid(grid),
        v: version,
        ...(inject ? { having: {} } : {}),
      };
      const check = checkAstVersion(input, [1]);
      alert.value = check.ok
        ? 'Accepted'
        : `${check.code}: ${check.message} (supported: ${check.supportedVersions.join(', ')})`;
      if (!check.ok) rowsAfterRefusal(grid.getVisibleRows(), 'clear');
    };
    demo.select(
      'Client AST version',
      [
        ['1', 'v1'],
        ['2', 'v2'],
        ['4', 'v4'],
      ],
      (v) => {
        version = Number(v);
        send();
      },
    );
    demo.toggle('Inject unknown node kind', false, (on) => {
      inject = on;
      send();
    });
    demo.button('Send query', send);
  },
} satisfies Example;
