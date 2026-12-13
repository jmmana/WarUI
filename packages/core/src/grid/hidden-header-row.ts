export interface WarGridHeaderRowOptions {
  readonly showColumnHeaders?: boolean;
  readonly columns: readonly {
    id: string;
    header?: string;
    accessibleLabel?: string;
  }[];
}

/** Resolves the header row: visually hidden headers stay in the accessibility tree with accessible labels. */
export function resolveGridHeaderRow(options: WarGridHeaderRowOptions) {
  const visible = options.showColumnHeaders !== false;
  return {
    visible,
    visuallyHiddenClass: visible ? undefined : 'sr-only',
    labels: options.columns.map((c) => ({
      id: c.id,
      label: c.accessibleLabel ?? c.header ?? c.id,
    })),
  };
}
