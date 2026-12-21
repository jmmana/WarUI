import { type WarPivotGridLayout, type WarPivotGridResult, type PivotAxisNode, getMemberPathKey, getCellKey, PIVOT_RESULT_VERSION } from './pivot-engine.js';
import { PivotProviderSession } from './pivot-sources-provider-session.js';
import type { PivotProvider } from './pivot-sources-provider-types.js';

type Expanded = { rows: ReadonlySet<string>; columns: ReadonlySet<string> };

/** Asks the provider for the members of one axis, only below expanded members. */
async function buildMemberTree(
  session: PivotProviderSession,
  axis: 'rows' | 'columns',
  fields: readonly string[],
  expanded: Expanded,
): Promise<PivotAxisNode> {
  const root: PivotAxisNode = {
    key: '',
    label: '',
    path: [],
    depth: 0,
    level: '',
    children: [],
  };
  const fill = async (node: PivotAxisNode): Promise<void> => {
    const field = fields[node.depth];
    if (!field) return;
    const res = await session.members({ axis, field, parentPath: node.path });
    node.children = res.members.map((m) => ({
      key: m.key,
      label: m.label ?? m.key,
      path: [...node.path, m.key],
      depth: node.depth + 1,
      level: field,
      children: [],
    }));
    await Promise.all(
      node.children
        .filter((c) => expanded[axis].has(getMemberPathKey(c.path)))
        .map(fill),
    );
  };
  if (fields.length) await fill(root);
  return root;
}

/** Builds a result from a provider: only visible members and cells are asked for. */
export async function loadProviderResult(
  session: PivotProviderSession,
  layout: WarPivotGridLayout,
  expanded: Expanded,
): Promise<WarPivotGridResult> {
  const [rowTree, colTree] = await Promise.all([
    buildMemberTree(session, 'rows', layout.rows, expanded),
    buildMemberTree(session, 'columns', layout.columns, expanded),
  ]);
  const flat = (n: PivotAxisNode): string[][] => [
    n.path,
    ...n.children.flatMap(flat),
  ];
  const res = await session.cells({
    rows: flat(rowTree),
    columns: flat(colTree),
    values: layout.values.map((v) => ({
      field: v.field,
      aggregate: v.aggregate,
    })),
  });
  const cells: Record<string, unknown[]> = {};
  for (const c of res.cells) cells[getCellKey(c.row, c.column)] = c.values;
  return {
    schemaVersion: PIVOT_RESULT_VERSION,
    rowTree,
    colTree,
    values: layout.values.map((v) => ({
      field: v.field,
      id: v.id ?? v.field,
      aggregate: v.aggregate ?? 'sum',
      caption: v.caption ?? v.field,
    })),
    cells,
    recordCount: 0,
  };
}

/** Checks any adapter against the contract. Returns one entry per check. */
export async function runProviderConformance(
  provider: PivotProvider,
  sample: { field: string; values: { field: string; aggregate?: string }[] },
): Promise<{ name: string; passed: boolean; message?: string }[]> {
  const out: { name: string; passed: boolean; message?: string }[] = [];
  const check = async (name: string, run: () => Promise<void> | void) => {
    try {
      await run();
      out.push({ name, passed: true });
    } catch (error) {
      out.push({ name, passed: false, message: (error as Error).message });
    }
  };
  const session = new PivotProviderSession(provider);
  await check('declares a compatible contract version', async () => {
    await session.connect();
  });
  const caps = session.capabilities;
  if (caps?.members)
    await check('getMembers returns string keys', async () => {
      await session.members({
        axis: 'rows',
        field: sample.field,
        parentPath: [],
      });
    });
  if (caps?.cells)
    await check('getCells returns row, column and values', async () => {
      await session.cells({ rows: [[]], columns: [[]], values: sample.values });
    });
  if (caps?.records)
    await check('getRecords returns an array', async () => {
      await session.records({ row: [], column: [], skip: 0, take: 1 });
    });
  await check('does not call undeclared capabilities', () => {
    for (const cap of ['members', 'cells', 'records'] as const)
      if (
        !caps?.[cap] &&
        session.calls.includes(`get${cap[0]?.toUpperCase()}${cap.slice(1)}`)
      )
        throw new Error(`called ${cap}`);
  });
  return out;
}
