import {
  contrastRatio,
  exportTokens,
  themes,
} from '@warlockcode/warui-themes';
import { afterEach, expect, it, vi } from 'vitest';
import { getTagFill } from './board-tags.js';
import { WarKanban } from './full.js';

afterEach(() => document.body.replaceChildren());

it('keeps a filled chip at 4.5 to 1 with the ink tokens of each theme', () => {
  const { light } = themes;
  const samples = [light['on-surface'], light.surface, light.primary];
  for (const theme of ['light', 'dark'] as const) {
    const css = exportTokens(theme);
    for (const sample of samples) {
      const fill = getTagFill(sample)!;
      expect(fill.background).toBe(sample);
      const name = fill.color.slice('var('.length, -1);
      const ink = css.match(new RegExp(`${name}: ([^;]+);`))![1]!;
      expect(contrastRatio(ink, sample)).toBeGreaterThanOrEqual(4.5);
    }
  }
});

it('drops the alpha of a filled chip and names the ink token', async () => {
  const { light } = themes;
  expect(getTagFill(`${light.primary}80`)).toEqual({
    background: light.primary,
    color: 'var(--war-ink-light)',
  });
  const board = new WarKanban();
  Object.assign(board, {
    tagVariant: 'filled',
    labelDefinitions: [{ id: 'bug', color: light.surface }],
    columns: [{ id: 'todo', title: 'To Do' }],
    cards: [{ id: 'a', title: 'Alpha', columnId: 'todo', labels: ['bug'] }],
  });
  document.body.append(board);
  await vi.waitFor(() =>
    expect(
      board.shadowRoot!.querySelector('.war-kanban-label')?.getAttribute('style'),
    ).toContain('color:var(--war-ink-dark)'),
  );
});
