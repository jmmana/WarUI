import { afterEach, expect, it } from 'vitest';
import { provideFeatures } from '../../base/features.js';
import * as board from './features/board.js';
import { WarKanban } from './war-kanban.js';

afterEach(() => document.body.replaceChildren());

const make = (ids: readonly string[]) =>
  ids.map((id) => ({ id, title: `Card ${id}`, columnId: 'todo' }));

const read = (element: WarKanban): Map<string, Element> =>
  new Map(
    Array.from(
      element.shadowRoot!.querySelectorAll('[data-card-id]'),
      (card) => [card.getAttribute('data-card-id')!, card],
    ),
  );

// One test: once applied, the board code stays for the whole file.
it('keeps the nodes by card when the data changes in the same update the board code arrives', async () => {
  const element = new WarKanban();
  element.columns = [
    { id: 'todo', title: 'To Do' },
    { id: 'done', title: 'Done' },
  ];
  element.cards = make(['a', 'b', 'c', 'd']);
  document.body.append(element);
  await Promise.resolve();
  const column = element.shadowRoot!.querySelector('[data-column-id="todo"]');
  expect(column!.hasAttribute('id')).toBe(false);
  const before = read(element);
  expect([...before.keys()]).toEqual(['a', 'b', 'c', 'd']);

  element.cards = make(['c', 'x', 'a', 'd']);
  provideFeatures(WarKanban, { board });
  await element.updateComplete;

  expect(element.shadowRoot!.querySelector('[data-column-id="todo"]')).toBe(
    column,
  );
  expect(column!.hasAttribute('id')).toBe(true);
  const after = read(element);
  expect([...after.keys()]).toEqual(['c', 'x', 'a', 'd']);
  for (const id of ['a', 'c', 'd']) expect(after.get(id)).toBe(before.get(id));
  for (const [id, card] of after)
    expect(card.textContent).toContain(`Card ${id}`);
});
