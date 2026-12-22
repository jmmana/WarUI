import type { PaletteController } from './palette-controller.js';

/** Moves through the results and chooses one; Escape belongs to the overlay. */
export function handlePaletteKeydown(
  controller: PaletteController,
  event: KeyboardEvent,
): void {
  if (event.defaultPrevented || event.isComposing) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const count = controller.results.length;
  const { active } = controller;
  const moves: Record<string, number> = {
    ArrowDown: (active + 1) % count,
    ArrowUp: (active - 1 + count) % count,
    Home: 0,
    End: count - 1,
  };
  if (event.key === 'Enter') controller.select(active);
  else if (event.key in moves && count) controller.setActive(moves[event.key]!);
  else return;
  event.preventDefault();
}
