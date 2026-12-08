/** A real treegrid: `<war-grid>` with its `treeData` and `detail` properties. */
import type {
  DetailPanelsOptions,
  TreeGrid,
  TreeGridOptions,
  TreeViewRow,
  WarGridDetailOptions,
  WarGridTreeOptions,
} from '@warlockcode/warui-core';
import { mountGridDemo, type GridDemo, type GridDemoOptions } from './index.js';

export interface Item {
  id: string;
  parentId?: string;
  name: string;
  owner: string;
  size: number;
  folder?: boolean;
}

const owners = ['Ada', 'Bruno', 'Celia', 'Diego'];

/** Departments, teams and people as parent id records. */
export const createTree = (): Item[] =>
  ['Engineering', 'Sales', 'Support'].flatMap((department, d) => [
    { id: `d${d}`, name: department, owner: owners[d]!, size: 0 },
    ...[0, 1, 2].flatMap((t) => [
      {
        id: `d${d}t${t}`,
        parentId: `d${d}`,
        name: `${department} team ${t + 1}`,
        owner: owners[(d + t) % 4]!,
        size: 0,
      },
      ...[0, 1, 2, 3].map((p) => ({
        id: `d${d}t${t}p${p}`,
        parentId: `d${d}t${t}`,
        name: `Person ${d + 1}.${t + 1}.${p + 1}`,
        owner: owners[p]!,
        size: 1 + ((d * 7 + t * 5 + p * 3) % 17),
      })),
    ]),
  ]);

export type Line = TreeViewRow<Item> | { kind: 'detail'; id: string };

export interface TreeDemoOptions {
  readonly tree?: Partial<TreeGridOptions<Item>>;
  readonly view?: Partial<GridDemoOptions<Line>>;
  readonly detail?: Omit<
    DetailPanelsOptions<unknown>,
    'onChange' | 'returnFocus'
  >;
  readonly checkboxes?: boolean;
}

export interface TreeDemo {
  readonly kit: TreeGrid<Item>;
  readonly demo: GridDemo<Line>;
  readonly details:
    | ReturnType<
        typeof import('@warlockcode/warui-core').createDetailPanels<unknown>
      >
    | undefined;
}

const columns = [
  { id: 'name', header: 'Name', width: 320 },
  { id: 'owner', header: 'Owner', width: 160 },
  { id: 'size', header: 'Size', width: 120, aggregate: 'sum' },
];

export function mountTreeDemo(
  target: HTMLElement,
  options: TreeDemoOptions = {},
): TreeDemo {
  const { rows, ...tree } = options.tree ?? {};
  const demo = mountGridDemo<Line>(target, {
    label: 'Organization',
    selection: 'none',
    editable: false,
    hideStatus: true,
    ...options.view,
    props: {
      rowData: rows ?? createTree(),
      columns,
      treeData: {
        getParentId: (row: Item) => row.parentId,
        defaultExpandedLevel: 2,
        ...tree,
        ...(options.checkboxes && { checkboxes: true }),
      } satisfies WarGridTreeOptions<Item>,
      ...(options.detail && {
        detail: options.detail satisfies WarGridDetailOptions,
      }),
    },
  });
  const element = demo.view.element.closest('war-grid') as unknown as {
    treeApi: TreeGrid<Item>;
    detailApi: TreeDemo['details'];
  };
  return {
    get kit() {
      return element.treeApi;
    },
    demo,
    get details() {
      return element.detailApi;
    },
  };
}
