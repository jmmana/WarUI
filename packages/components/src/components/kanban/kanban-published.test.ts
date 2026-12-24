import { afterEach, expect, it } from 'vitest';
import { boardStyles } from './board-styles.js';
import { WarKanban } from './war-kanban.js';

afterEach(() => document.body.replaceChildren());

/** Returns the declarations of one rule of the board stylesheet. */
const readRule = (selector: string): string => {
  const css = boardStyles.cssText.replace(/\/\*[\s\S]*?\*\//g, '');
  const rules = css.split('}').map((part) => part.split('{'));
  const found = rules.find((rule) => rule.at(-2)?.trim() === selector);
  return found?.at(-1) ?? '';
};

it('reads the title and count of a default heading from one text', async () => {
  const board = new WarKanban();
  board.showColumnCount = true;
  board.columns = [{ id: 'review', title: 'Review' }];
  document.body.append(board);
  await board.updateComplete;
  await new Promise((resolve) => setTimeout(resolve));
  await board.updateComplete;
  const heading = board.shadowRoot!.querySelector('h2')!;
  const read = Array.from(heading.children).filter(
    (node) => node.getAttribute('aria-hidden') !== 'true',
  );
  expect(read.map((node) => node.textContent)).toEqual(['Review, 0 cards']);
  expect(heading.querySelector('[aria-hidden]')?.textContent).toBe('Review');
});

it('gives the column boundary no layout space, so weights stay exact', () => {
  expect(readRule('.war-kanban-column')).not.toContain('border: ');
  expect(readRule('.war-kanban-column::after')).toContain('position: absolute');
});

it('scrolls the board, not the lists, unless a list is told or long', () => {
  expect(readRule('.war-kanban-cards')).not.toContain('overflow');
  expect(readRule('.war-kanban-column')).toContain(
    'min-block-size: max-content',
  );
  expect(readRule('.war-kanban-cards[data-long]')).toContain(
    'overflow-y: auto',
  );
  expect(readRule(":host([scroll-mode='column']) .war-kanban-cards")).toContain(
    'overflow-y: auto',
  );
});
