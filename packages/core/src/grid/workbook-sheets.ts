export interface WarGridSheet {
  readonly id: string;
  readonly name: string;
}

/** Workbook sheets bar: add, remove, rename, move and activate with unique names. */
export function createGridWorkbook(initial: readonly WarGridSheet[]) {
  let sheets = [...initial];
  let active = sheets[0]?.id;
  const unique = (name: string, ignore?: string) =>
    !sheets.some(
      (s) => s.id !== ignore && s.name.toLowerCase() === name.toLowerCase(),
    );
  return {
    get sheets() {
      return sheets;
    },
    get activeSheet() {
      return active;
    },
    addSheet(sheet: WarGridSheet) {
      if (!unique(sheet.name))
        throw new Error(`Sheet name "${sheet.name}" is taken`);
      sheets = [...sheets, sheet];
      active ??= sheet.id;
    },
    removeSheet(id: string) {
      if (sheets.length <= 1)
        throw new Error('A workbook needs at least one sheet');
      const i = sheets.findIndex((s) => s.id === id);
      sheets = sheets.filter((s) => s.id !== id);
      if (active === id) active = sheets[Math.min(i, sheets.length - 1)]?.id;
    },
    renameSheet(id: string, name: string) {
      if (!unique(name, id)) throw new Error(`Sheet name "${name}" is taken`);
      sheets = sheets.map((s) => (s.id === id ? { ...s, name } : s));
    },
    moveSheet(id: string, index: number) {
      const s = sheets.find((x) => x.id === id);
      if (!s) return;
      const rest = sheets.filter((x) => x.id !== id);
      rest.splice(Math.max(0, Math.min(index, rest.length)), 0, s);
      sheets = rest;
    },
    activateSheet(id: string) {
      if (sheets.some((s) => s.id === id)) active = id;
    },
  };
}
