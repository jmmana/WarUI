import type { WarGridSystem } from './war-grid-system.js';

/** Helpers that set data, trigger interactions and read state without relying on internal markup. */
export function warGridSystemTestUtils(grid: WarGridSystem): {
  setItems(items: WarGridSystem['items']): Promise<void>;
  setWidth(width: number): Promise<void>;
  cells(): HTMLElement[];
  state(): { cells: number; columns: number; breakpoint: string };
} {
  const cells = (): HTMLElement[] => [
    ...Array.from(grid.children).filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && child.slot !== 'empty',
    ),
    ...(grid.shadowRoot?.querySelectorAll<HTMLElement>('.cell') ?? []),
  ];
  const settle = async (): Promise<void> => {
    await grid.updateComplete;
    await new Promise((resolve) =>
      requestAnimationFrame(() => resolve(undefined)),
    );
  };
  return {
    async setItems(items) {
      grid.items = items;
      await settle();
    },
    async setWidth(width) {
      grid.style.inlineSize = `${width}px`;
      await settle();
    },
    cells,
    state: () => ({
      cells: cells().filter((cell) => !cell.hidden).length,
      columns: grid.columnCount,
      breakpoint: grid.breakpoint,
    }),
  };
}
