/** Texts of the group rows; replace them to translate. */
export interface WarGridGroupingTexts {
  readonly expand: (label: string) => string;
  readonly collapse: (label: string) => string;
  readonly selectGroup: (label: string) => string;
  readonly selectRow: (rowId: string) => string;
  readonly columnMenu: (columnId: string) => string;
}

export const defaultGroupingTexts: WarGridGroupingTexts = {
  expand: (label) => `Expand ${label}`,
  collapse: (label) => `Collapse ${label}`,
  selectGroup: (label) => `Select ${label}`,
  selectRow: (rowId) => `Select row ${rowId}`,
  columnMenu: (columnId) => `${columnId} menu`,
};
