/** Display text per cell: stored formula in the active locale syntax, or the value. */
export function showFormulasDisplay(
  cell: { formula?: string; value: unknown },
  show: boolean,
  toLocal: (f: string) => string = (f) => f,
): string {
  return show && cell.formula ? toLocal(cell.formula) : String(cell.value);
}

/** Remembers column widths so they return when the mode is turned off. */
export function createShowFormulasMode(widths: Record<string, number>) {
  const saved = { ...widths };
  let current = { ...widths };
  let on = false;
  return {
    toggle(measure: (colId: string) => number): Record<string, number> {
      on = !on;
      current = on
        ? Object.fromEntries(
            Object.keys(saved).map((c) => [
              c,
              Math.max(saved[c] ?? 0, measure(c)),
            ]),
          )
        : { ...saved };
      return current;
    },
    get on() {
      return on;
    },
  };
}
