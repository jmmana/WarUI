export type WarGridFilterUi = 'text' | 'select' | 'range' | 'date' | 'boolean';
export type WarGridFilterPlacement = 'row' | 'header-menu' | 'sidebar';

/** Picks the default filter UI for a column type and resolves whether the operator control shows. */
export function resolveGridFilterUi(column: {
  type?: string;
  filterUi?: WarGridFilterUi;
  filterPlacement?: WarGridFilterPlacement;
  operatorControl?: boolean;
}) {
  const byType: Record<string, WarGridFilterUi> = {
    number: 'range',
    date: 'date',
    boolean: 'boolean',
  };
  const ui = column.filterUi ?? byType[column.type ?? ''] ?? 'text';
  return {
    ui,
    placement: column.filterPlacement ?? 'row',
    showOperator: column.operatorControl ?? (ui === 'text' || ui === 'range'),
  };
}
