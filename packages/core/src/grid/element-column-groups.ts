/**
 * Multi-level, collapsible column groups on `<war-grid>`. A column names its
 * groups from the outermost in (`group: ['2027', 'Q1']`); collapsing one hides
 * columns of the grid and keeps its sorting, widths and scroll.
 */
import type { GridViewHeaderGroup } from './view/grid-view.js';

/** Settings of one group, keyed by its path joined with `/`. */
export interface WarGridColumnGroup {
  /** Shows a button on the group header. */
  readonly collapsible?: boolean;
  /** Starts collapsed. */
  readonly collapsed?: boolean;
}

export type WarGridColumnGroups = Readonly<Record<string, WarGridColumnGroup>>;

export interface GroupedColumn {
  readonly id: string;
  readonly group?: string | readonly string[];
  /** `open`: only while the group is expanded. `closed`: only while collapsed. */
  readonly groupShow?: 'open' | 'closed';
}

export interface ColumnGroupsModel {
  /** Header bands over a column, outermost first. */
  header(id: string): readonly GridViewHeaderGroup[] | undefined;
  /** Ids hidden by the collapsed (and expanded) groups. */
  hidden(): ReadonlySet<string>;
}

const pathOf = (column: GroupedColumn): readonly string[] =>
  typeof column.group === 'string' ? [column.group] : (column.group ?? []);

export function columnGroupsModel(
  columns: readonly GroupedColumn[],
  settings: WarGridColumnGroups,
  collapsed: ReadonlySet<string>,
  toggle: (key: string, collapse: boolean) => void,
): ColumnGroupsModel {
  const members = new Map<string, GroupedColumn[]>();
  const keys = (column: GroupedColumn) =>
    pathOf(column).map((_, level, path) => path.slice(0, level + 1).join('/'));
  for (const column of columns)
    for (const key of keys(column))
      members.set(key, [...(members.get(key) ?? []), column]);
  const byId = new Map(columns.map((column) => [column.id, column]));
  return {
    header(id) {
      const column = byId.get(id);
      if (!column) return undefined;
      const path = pathOf(column);
      return keys(column).map((key, level) => ({
        key,
        label: path[level]!,
        ...(settings[key]?.collapsible && {
          collapsed: collapsed.has(key),
          toggle: () => toggle(key, !collapsed.has(key)),
        }),
      }));
    },
    hidden() {
      const out = new Set<string>();
      const depth = (key: string) => key.split('/').length;
      // Inner groups first, so an outer one keeps a column that is still shown.
      const inner = [...members].sort(([a], [b]) => depth(b) - depth(a));
      for (const [key, list] of inner) {
        const closed = collapsed.has(key);
        // `groupShow` speaks about the innermost group of its column.
        const marked = list.filter(
          (column) => column.groupShow && keys(column).at(-1) === key,
        );
        if (marked.length) {
          for (const column of marked)
            if (column.groupShow === (closed ? 'open' : 'closed'))
              out.add(column.id);
        } else if (closed) {
          // Without `groupShow`, a collapsed group keeps its first column.
          const keep = list.find((column) => !out.has(column.id));
          for (const column of list) if (column !== keep) out.add(column.id);
        }
      }
      return out;
    },
  };
}
