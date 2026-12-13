export type GridCardRole = 'title' | 'subtitle' | 'field' | 'hidden';

export interface GridCardColumn {
  readonly field: string;
  readonly header: string;
  readonly cardRole?: GridCardRole;
}

export interface GridResponsiveLayout {
  readonly mode: 'cards';
  readonly breakpoint: number;
}

export const gridCardLayoutExperimental = true;

/** Layout mode for the available width; the data and view state are never touched. */
export function gridLayoutMode(
  width: number,
  layout: GridResponsiveLayout | undefined,
): 'table' | 'cards' {
  return layout && width < layout.breakpoint ? 'cards' : 'table';
}

export interface GridCard {
  readonly title: string;
  readonly subtitle: string;
  readonly fields: readonly { label: string; value: string }[];
}

/** Builds a card from a row following each column's cardRole; hidden columns are omitted. */
export function gridBuildCard(
  row: Readonly<Record<string, unknown>>,
  columns: readonly GridCardColumn[],
): GridCard {
  const text = (c: GridCardColumn) => {
    const v = row[c.field];
    return typeof v === 'string' ||
      typeof v === 'number' ||
      typeof v === 'boolean'
      ? String(v)
      : '';
  };
  return {
    title: columns
      .filter((c) => c.cardRole === 'title')
      .map(text)
      .join(' '),
    subtitle: columns
      .filter((c) => c.cardRole === 'subtitle')
      .map(text)
      .join(' '),
    fields: columns
      .filter((c) => (c.cardRole ?? 'field') === 'field')
      .map((c) => ({ label: c.header, value: text(c) })),
  };
}
