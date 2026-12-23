/** DATA-A05 F13 the index bar, from the component entry alone. Layout is checked in e2e. */
import { afterEach, describe, expect, it } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import { handleUntil, createList, getRoot, getAll, getRowKeys, getHeadingKeys, getEvents, handleKeyPress, type Row } from './groups-test-fixture.js';

afterEach(() => {
  document.body.replaceChildren();
});

const words = ['Ana', 'Bea', 'Cal', 'Dan', 'Eve', 'Fay'];
const directory: Row[] = words.flatMap((word, g) =>
  Array.from({ length: 6 }, (_, i) => ({ id: g * 10 + i, initial: word[0], name: word })),
);

describe('F13 index bar', () => {
  const start = async (more: Record<string, unknown> = {}) => {
    const view = createList({ data: directory, groupBy: 'initial', groupOptions: { indexBar: { alphabet: ['A', 'B', 'Z', 'E'] } }, ...more }, 200);
    await handleUntil(() => getAll(view, '[part="index-letter"]').length === 4 && getHeadingKeys(view).length, 'bar');
    return view;
  };
  const letter = (view: WarDataView, at: number) => getAll(view, '[part="index-letter"]')[at]!;

  it('jumps, expands a collapsed group and reports it', async () => {
    const view = await start({ collapsedGroups: ['E'] });
    const jumps = getEvents(view, 'index-jump');
    letter(view, 3).click();
    expect(jumps[0]!['letter']).toBe('E');
    await handleUntil(() => getRowKeys(view).includes('40'), 'expanded');
  });

  it('disables empty letters and skips them with the arrows', async () => {
    const view = await start();
    expect(letter(view, 2).getAttribute('aria-disabled')).toBe('true');
    letter(view, 1).focus();
    handleKeyPress(letter(view, 1), 'ArrowDown');
    expect(getRoot(view).activeElement === letter(view, 3)).toBe(true);
    handleKeyPress(letter(view, 3), 'Home');
    expect(getRoot(view).activeElement === letter(view, 0)).toBe(true);
  });

  it('can be told to stop on empty letters too', async () => {
    const view = await start({ groupOptions: { indexBar: { alphabet: ['A', 'B', 'Z', 'E'], skipEmpty: false } } });
    letter(view, 1).focus();
    handleKeyPress(letter(view, 1), 'ArrowDown');
    expect(getRoot(view).activeElement === letter(view, 2)).toBe(true);
  });

  it('answers scrollToIndex asked before its code', async () => {
    const view = createList({ data: directory, groupBy: 'initial', groupOptions: { indexBar: true } }, 200);
    const jumps = getEvents(view, 'index-jump');
    view.scrollToIndex('D');
    await handleUntil(() => jumps.length, 'jump');
  });
});
