import { afterEach, describe, expect, it, vi } from 'vitest';
import { create, getEvents, handleClick } from './__fixtures__/proof.js';

afterEach(() => {
  document.body.innerHTML = '';
});

type Picker = Awaited<ReturnType<typeof create>>;

const getTitle = (el: Picker) =>
  el.shadowRoot!.querySelector<HTMLElement>('[part=title]')!;

describe('DATE-A05-F04 drill-up', () => {
  it('goes one level per title click and says from and to once', async () => {
    const el = await create();
    const seen = getEvents(el, 'view-change');
    getTitle(el).click();
    await el.updateComplete;
    getTitle(el).click();
    await el.updateComplete;
    expect(seen.map((d) => [d['from'], d['to']])).toEqual([
      ['day', 'month'],
      ['month', 'year'],
    ]);
    expect(seen[0]).toMatchObject({ view: 'month', previousView: 'day' });
    expect((seen[0]!['activeDate'] as Date).toISOString().slice(0, 7)).toBe(
      '2024-03',
    );
  });
});

describe('DATE-A05-F23 controlled view', () => {
  it('only asks until currentView is set', async () => {
    const el = await create({ currentView: 'month' });
    expect(el.currentView).toBe('month');
    const asked = getEvents(el, 'current-view-change');
    const changed = getEvents(el, 'view-change');
    await handleClick(el, 4);
    expect(asked[0]).toMatchObject({
      from: 'month',
      to: 'day',
      reason: 'drill-down',
    });
    expect(el.currentView).toBe('month');
    expect(changed).toEqual([]);
    el.currentView = 'day';
    await el.updateComplete;
    expect(el.currentView).toBe('day');
    expect(changed).toHaveLength(1);
    expect(asked).toHaveLength(1);
  });

  it('gives the view back when unset', async () => {
    const el = await create({ currentView: 'year' });
    el.currentView = undefined;
    el.setView('month');
    expect(el.currentView).toBe('month');
  });

  it('ignores a view outside the limits, with a warning', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await create({ maxView: 'month' });
    el.currentView = 'decade';
    expect(el.currentView).toBe('day');
    expect(el.setView('decade')).toBe(false);
    expect(warn).toHaveBeenCalled();
    warn.mockRestore();
  });

  it('says when the active day moves', async () => {
    const el = await create();
    const seen = getEvents(el, 'active-date-change');
    el.navigate('next');
    await vi.waitFor(() => expect(seen).toHaveLength(1));
    expect((seen[0]!['activeDate'] as Date).toISOString().slice(0, 7)).toBe(
      '2024-04',
    );
  });
});
