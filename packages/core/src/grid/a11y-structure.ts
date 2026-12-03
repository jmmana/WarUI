import { GridConfigError, type GridApi } from './create-grid.js';
import { formatCellText } from './local-data.js';

export type AccessibilityPattern = 'grid' | 'treegrid';

export interface A11yNode {
  readonly role: string;
  readonly name?: string;
  readonly children?: readonly A11yNode[];
}

export interface A11yValidation {
  readonly valid: boolean;
  readonly errors: readonly string[];
}

export interface AccessibleGridOptions {
  /** Accessible name of the grid root. */
  readonly label: string;
  /** Defaults to 'grid'. */
  readonly accessibilityPattern?: AccessibilityPattern;
  /** Column id whose body cells get role rowheader. Defaults to none. */
  readonly rowHeaderField?: string;
  /** Visual header row. A hidden header stays in the accessibility tree. Defaults to true. */
  readonly headerVisible?: boolean;
  readonly a11yStructureValidated?: (result: A11yValidation) => void;
}

export interface AccessibleGrid {
  getAccessibilityTree(): A11yNode;
  setRowHeaderField(columnId: string | undefined): void;
  setHeaderVisible(visible: boolean): void;
  /** Renders into the container and validates the result. */
  render(container: HTMLElement): HTMLElement;
  validate(root: Element): A11yValidation;
  dispose(): void;
}

const hiddenCss =
  'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
const cellRoles = ['columnheader', 'rowheader', 'gridcell'];

/** Renders and describes the ARIA grid role structure. */
export function createAccessibleGrid<TRow extends object>(
  api: GridApi<TRow>,
  options: AccessibleGridOptions,
): AccessibleGrid {
  const pattern = options.accessibilityPattern ?? 'grid';
  if (pattern !== 'grid' && pattern !== 'treegrid')
    throw new GridConfigError(
      'accessibilityPattern',
      'expected "grid" or "treegrid"',
    );
  if (!options.label)
    throw new GridConfigError('label', 'expected a non-empty string');
  let rowHeader = options.rowHeaderField;
  let headerVisible = options.headerVisible !== false;
  let disposed = false;
  const check = (id: string | undefined) => {
    if (id !== undefined && !api.getColumns().some((c) => c.id === id))
      throw new GridConfigError('rowHeaderField', `unknown column "${id}"`);
  };
  check(rowHeader);
  const columns = () => api.getColumns().filter((c) => !c.hidden);
  const title = (c: { id: string; header?: string }) => c.header ?? c.id;

  const validate = (root: Element): A11yValidation => {
    const errors: string[] = [];
    const role = (e: Element) => e.getAttribute('role');
    if (role(root) !== pattern) errors.push(`root must have role ${pattern}`);
    for (const child of Array.from(root.children)) {
      const r = role(child);
      if (r === 'rowgroup') {
        for (const row of Array.from(child.children))
          if (role(row) !== 'row') errors.push('rowgroup must own only rows');
      } else if (r !== 'row')
        errors.push('grid must own only rowgroups or rows');
    }
    for (const row of Array.from(root.querySelectorAll('[role="row"]'))) {
      const parent = row.parentElement;
      if (parent !== root && role(parent as Element) !== 'rowgroup')
        errors.push('row must be owned by a rowgroup or the grid');
      for (const cell of Array.from(row.children))
        if (!cellRoles.includes(role(cell) ?? ''))
          errors.push('row must own only cells');
    }
    const result = { valid: errors.length === 0, errors };
    try {
      options.a11yStructureValidated?.(result);
    } catch (error) {
      console.error(error);
    }
    return result;
  };

  return {
    getAccessibilityTree() {
      const cols = columns();
      const header: A11yNode = {
        role: 'row',
        children: cols.map((c) => ({ role: 'columnheader', name: title(c) })),
      };
      const body: A11yNode[] = api.getVisibleRows().map((row) => ({
        role: 'row',
        children: cols.map((c) => ({
          role: c.id === rowHeader ? 'rowheader' : 'gridcell',
          name: formatCellText(api.getCellValue(row, c.id)),
        })),
      }));
      return {
        role: pattern,
        name: options.label,
        children: [
          { role: 'rowgroup', children: [header] },
          { role: 'rowgroup', children: body },
        ],
      };
    },
    setRowHeaderField(id) {
      check(id);
      rowHeader = id;
    },
    setHeaderVisible(visible) {
      headerVisible = visible;
    },
    render(container) {
      if (disposed) throw new GridConfigError('grid', 'already disposed');
      const doc = container.ownerDocument;
      const make = (role: string, text?: string) => {
        const el = doc.createElement('div');
        el.setAttribute('role', role);
        if (text !== undefined) el.textContent = text;
        return el;
      };
      const cols = columns();
      const rows = api.getVisibleRows();
      const root = make(pattern);
      root.setAttribute('aria-label', options.label);
      root.setAttribute('aria-rowcount', String(rows.length + 1));
      root.setAttribute('aria-colcount', String(cols.length));
      const head = make('rowgroup');
      const headRow = make('row');
      headRow.setAttribute('aria-rowindex', '1');
      if (!headerVisible) headRow.style.cssText = hiddenCss;
      cols.forEach((c, i) => {
        const cell = make('columnheader', title(c));
        cell.setAttribute('aria-colindex', String(i + 1));
        cell.style.display = 'inline-block';
        cell.style.minWidth = '8em';
        headRow.append(cell);
      });
      head.append(headRow);
      const body = make('rowgroup');
      rows.forEach((row, r) => {
        const line = make('row');
        line.setAttribute('aria-rowindex', String(r + 2));
        cols.forEach((c, i) => {
          const cell = make(
            c.id === rowHeader ? 'rowheader' : 'gridcell',
            formatCellText(api.getCellValue(row, c.id)),
          );
          cell.setAttribute('aria-colindex', String(i + 1));
          cell.style.display = 'inline-block';
          cell.style.minWidth = '8em';
          line.append(cell);
        });
        body.append(line);
      });
      root.append(head, body);
      container.replaceChildren(root);
      validate(root);
      return root;
    },
    validate,
    dispose() {
      disposed = true;
    },
  };
}
