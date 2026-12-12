export type BuiltInRowAction = 'edit' | 'delete' | 'addBelow' | 'pin';

export interface CustomRowAction<TRow> {
  readonly id: string;
  readonly label: string;
  readonly hidden?: (row: TRow) => boolean;
  readonly disabled?: (row: TRow) => boolean;
}

export interface RowActionStripOptions<TRow> {
  readonly actions: readonly (BuiltInRowAction | CustomRowAction<TRow>)[];
  readonly position?: 'end' | 'start' | 'overlay';
  readonly showOn?: 'hover' | 'focus' | 'both';
  readonly isReadOnly?: (row: TRow) => boolean;
  /** Built-in actions run the same commands the grid exposes. */
  readonly commands: Readonly<Record<BuiltInRowAction, (row: TRow) => void>>;
  readonly onRowActionClick?: (event: {
    rowId: string;
    action: string;
  }) => void;
  readonly rowId: (row: TRow) => string;
  /** Coarse pointers show the strip on tap. */
  readonly touch?: boolean;
}

export interface StripAction {
  readonly id: string;
  readonly label: string;
  readonly disabled: boolean;
}

export interface RowActionStrip<TRow> {
  /** Id of the one row that shows the strip. */
  readonly rowId: () => string | null;
  hover(row: TRow | null): void;
  focus(row: TRow | null): void;
  tap(row: TRow): void;
  actionsFor(row: TRow): readonly StripAction[];
  click(row: TRow, actionId: string): boolean;
  /** Where the strip goes for a row near the viewport edge. */
  placement(
    rowTop: number,
    rowHeight: number,
    viewportHeight: number,
  ): 'above' | 'below';
}

export function createRowActionStrip<TRow>(
  options: RowActionStripOptions<TRow>,
): RowActionStrip<TRow> {
  const showOn = options.showOn ?? 'both';
  let hovered: string | null = null;
  let focused: string | null = null;
  let tapped: string | null = null;
  const labels: Record<BuiltInRowAction, string> = {
    edit: 'Edit',
    delete: 'Delete',
    addBelow: 'Add row below',
    pin: 'Pin',
  };
  const actionsFor = (row: TRow): StripAction[] =>
    options.actions.flatMap((a): StripAction[] => {
      if (typeof a === 'string')
        return [
          {
            id: a,
            label: labels[a],
            disabled: !!options.isReadOnly?.(row) && a !== 'pin',
          },
        ];
      return a.hidden?.(row)
        ? []
        : [{ id: a.id, label: a.label, disabled: !!a.disabled?.(row) }];
    });
  return {
    rowId: () =>
      options.touch
        ? tapped
        : showOn === 'hover'
          ? hovered
          : showOn === 'focus'
            ? focused
            : (hovered ?? focused),
    hover(row) {
      hovered = row ? options.rowId(row) : null;
    },
    focus(row) {
      focused = row ? options.rowId(row) : null;
    },
    tap(row) {
      const id = options.rowId(row);
      tapped = tapped === id ? null : id;
    },
    actionsFor,
    click(row, actionId) {
      const action = actionsFor(row).find((a) => a.id === actionId);
      if (!action || action.disabled) return false;
      if (actionId in labels)
        options.commands[actionId as BuiltInRowAction](row);
      options.onRowActionClick?.({
        rowId: options.rowId(row),
        action: actionId,
      });
      return true;
    },
    placement: (top, height, viewport) =>
      top + height + 32 > viewport ? 'above' : 'below',
  };
}
