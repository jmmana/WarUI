import type { Example } from '../../lib/examples.js';
import { pageRows } from './_demo/page-demo.js';
import { mountSelectDemo } from './_demo/select-demo.js';

const source =
  "let scope = 'page';\nconst { selection, ids, demo } = mountSelectDemo(target, { paging: { paginationPageSize: 20 } });\nconst state = demo.output('Header checkbox', 'none');\nconst rowsOfScope = () =>\n  scope === 'page' ? ids() : pageRows.filter((row) => scope === 'all' || row.owner === 'Ana').map((row) => String(row.id));\ndemo.select('Scope', [['page', 'Current page'], ['filtered', 'Filtered (owner Ana)'], ['all', 'All rows']], (value) => {\n  scope = value;\n  state.textContent = selection.getScopeState(rowsOfScope());\n});\ndemo.button('Header checkbox', () => {\n  selection.toggleScope(rowsOfScope());\n  state.textContent = selection.getScopeState(rowsOfScope());\n});";

export default {
  featureId: 'GRID-A11-F05',
  title: 'Header select-all with configurable scope',
  description:
    'The header checkbox selects or deselects all rows within a configurable scope: the current page, all filtered rows, or all rows in the data set. It shows an indeterminate state when only part of the scope is selected. Making the scope explicit prevents users from accidentally acting on hidden rows.',
  expectedBehavior:
    'The header button selects the page, the filtered rows or all rows and reports all, some or none.',
  status: 'experimental',
  controls: [],
  api: [
    {
      kind: 'Method',
      name: 'toggleScope',
      description: 'Selects a scope, or clears it when already full.',
    },
    {
      kind: 'Method',
      name: 'getScopeState',
      description: 'all, some or none.',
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
    let scope = 'page';
    const { selection, ids, demo } = mountSelectDemo(target, {
      paging: { paginationPageSize: 20 },
    });
    const state = demo.output('Header checkbox', 'none');
    const rowsOfScope = () =>
      scope === 'page'
        ? ids()
        : pageRows
            .filter((row) => scope === 'all' || row.owner === 'Ana')
            .map((row) => String(row.id));
    demo.select(
      'Scope',
      [
        ['page', 'Current page'],
        ['filtered', 'Filtered (owner Ana)'],
        ['all', 'All rows'],
      ],
      (value) => {
        scope = value;
        state.textContent = selection.getScopeState(rowsOfScope());
      },
    );
    demo.button('Header checkbox', () => {
      selection.toggleScope(rowsOfScope());
      state.textContent = selection.getScopeState(rowsOfScope());
    });
  },
} satisfies Example;
