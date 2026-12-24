/** DATA-A05 F17 detail panels, from the component entry alone. Layout is checked in e2e. */
import { html } from 'lit';
import { afterEach, describe, expect, it } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';
import { handleUntil, createList, getRoot, getAll, getOne, getHeadingKeys, handleKeyPress, people } from './groups-test-fixture.js';

afterEach(() => {
  document.body.replaceChildren();
});

describe('F17 detail panels', () => {
  const detail = { mode: 'single', template: () => html`<input />` };
  const start = async (more: Record<string, unknown> = {}) => {
    const view = createList({ data: people, detail, ...more });
    await handleUntil(() => getAll(view, '[part="detail-toggle"]').length === 3, 'togglers');
    return view;
  };
  const open = (view: WarDataView) => getAll(view, '[part="detail"]').filter((el) => !el.hidden);

  it('renders on first opening, one at a time', async () => {
    const view = await start();
    expect(getAll(view, '[part="detail"]')).toHaveLength(0);
    view.openDetail(1);
    view.openDetail(2);
    await view.updateComplete;
    expect(open(view)).toHaveLength(1);
    expect(open(view)[0]!.dataset['detailFor']).toBe('2');
  });

  it('stays with its item over a new order and a grouping', async () => {
    const view = await start();
    view.openDetail(3);
    view.data = [...people].reverse();
    view.groupBy = 'city';
    await handleUntil(() => getHeadingKeys(view).length === 2 && open(view).length === 1, 'still open');
    expect(open(view)[0]!.previousElementSibling!.getAttribute('data-key')).toBe('3');
  });

  it('keeps its keys to itself and Escape returns to the item', async () => {
    const view = await start();
    let outside = 0;
    view.addEventListener('keydown', () => outside++);
    getOne(view, '[part="detail-toggle"]').click();
    await handleUntil(() => getOne(view, '[part="detail"] input'), 'panel');
    handleKeyPress(getOne(view, '[part="detail"] input'), 'ArrowDown');
    handleKeyPress(getOne(view, '[part="detail"] input'), 'Escape');
    expect(outside).toBe(0);
    expect(getRoot(view).activeElement === getOne(view, '[part="detail-toggle"]')).toBe(true);
  });

});
