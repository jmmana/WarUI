/** The preset component that matches a recommendation. */
import type { Outcome } from './tree-view-grid-rules.js';

const ROWS = [
  { id: 'plan', parentId: null, name: 'Plan', owner: 'Design', days: 8 },
  { id: 'scope', parentId: 'plan', name: 'Scope', owner: 'Design', days: 3 },
  { id: 'build', parentId: null, name: 'Build', owner: 'Code', days: 20 },
  {
    id: 'screens',
    parentId: 'build',
    name: 'Screens',
    owner: 'Code',
    days: 12,
  },
  { id: 'tests', parentId: 'build', name: 'Tests', owner: 'Code', days: 8 },
];
const NAMES = { name: 'Task', owner: 'Team', days: 'Days' };

/** Creates a tree grid, a data grid, or a data grid with tree data. */
export async function renderPreview(
  document: Document,
  outcome: Outcome,
): Promise<HTMLElement> {
  if (outcome === 'tree-grid' || outcome === 'both') {
    await import('@warlockcode/warui/components/tree-grid/war-tree-grid');
    return Object.assign(document.createElement('war-tree-grid'), {
      dataMode: 'flat',
      data: ROWS.map((row) => ({ ...row })),
      columns: Object.entries(NAMES).map(([field, header]) => ({
        field,
        header,
      })),
      defaultExpandDepth: 1,
    });
  }
  await import('@warlockcode/warui/components/grid/war-grid');
  return Object.assign(document.createElement('war-grid'), {
    columns: Object.entries(NAMES).map(([id, header]) => ({ id, header })),
    rowData: ROWS.map((row) => ({ ...row })),
    ...(outcome === 'hybrid' && {
      treeData: {
        getParentId: (row: { parentId?: string }) => row.parentId ?? undefined,
        defaultExpandedLevel: 2,
      },
    }),
  });
}
