import { afterEach, expect, it, vi } from 'vitest';
import { WarKanban } from './full.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** Mounts a board and lets its start-up work finish. */
async function mount(options: Partial<WarKanban>): Promise<WarKanban> {
  const board = new WarKanban();
  Object.assign(board, options);
  document.body.append(board);
  await board.updateComplete;
  await new Promise((resolve) => setTimeout(resolve, 0));
  return board;
}

it('states the width of the sub-columns, so their group is as wide as them', async () => {
  const board = await mount({
    columns: [
      { id: 'todo', title: 'To Do' },
      {
        id: 'dev',
        title: 'Development',
        children: [{ id: 'doing', title: 'Doing' }],
      },
    ],
  });
  const column = board.shadowRoot!.querySelector<HTMLElement>(
    '[data-column-id="doing"]',
  )!;
  expect(column.style.getPropertyValue('inline-size')).toBe('272px');
});

it('applies a breakpoint after the resize callback, and not once removed', async () => {
  const fire: (() => void)[] = [];
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        fire.push(callback);
      }
      observe(): void {}
      disconnect(): void {}
    },
  );
  const board = await mount({
    columns: [{ id: 'todo', title: 'To Do' }],
    breakpoints: [{ name: 'narrow', maxWidth: 600 }],
  });
  const width = vi.spyOn(board, 'getBoundingClientRect');
  width.mockReturnValue({ width: 400 } as DOMRect);
  const frame = () => new Promise((done) => requestAnimationFrame(done));
  for (const callback of fire) callback();
  expect(board.activeBreakpoint).toBeUndefined();
  await frame();
  expect(board.activeBreakpoint).toBe('narrow');
  width.mockReturnValue({ width: 900 } as DOMRect);
  for (const callback of fire) callback();
  board.remove();
  await frame();
  expect(board.activeBreakpoint).toBe('narrow');
});
