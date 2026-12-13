import { describe, expect, it } from 'vitest';
import { createToaster } from './toast-store.js';
import './war-toast-center.js';
import type { WarToastBadge, WarToastCenter } from './war-toast-center.js';

let n = 0;
async function mount(count = 3, attrs: Partial<WarToastCenter> = {}) {
  const id = `center${++n}`;
  const store = createToaster({
    id,
    bufferBeforeMount: false,
    enterDuration: 0,
    exitDuration: 0,
    history: true,
  });
  for (let i = 1; i <= count; i++)
    store.show(`Item ${i}`, { type: i % 2 ? 'info' : 'error' }).dismiss();
  const center = document.createElement('war-toast-center') as WarToastCenter;
  center.toasterId = id;
  Object.assign(center, attrs);
  document.body.append(center);
  await center.updateComplete;
  const q = <T extends Element>(s: string) =>
    center.shadowRoot!.querySelector<T>(s);
  const all = (s: string) =>
    Array.from(center.shadowRoot!.querySelectorAll<HTMLElement>(s));
  return { store, center, q, all };
}

describe('war-toast-center', () => {
  it('lists the history newest first, with an empty state', async () => {
    const { center, all, q } = await mount(3);
    expect(
      all('[part=entry]').map((e) => e.textContent?.trim().split('\n')[0]),
    ).toEqual(['Item 3', 'Item 2', 'Item 1']);
    const empty = await mount(0, { emptyText: 'Nothing yet' });
    expect(empty.q('[part=empty]')?.textContent?.trim()).toBe('Nothing yet');
    center.remove();
    void q;
  });

  it('marks read and unread, shows a badge count and updates live', async () => {
    const { store, center, all } = await mount(2);
    const badge = document.createElement('war-toast-badge') as WarToastBadge;
    badge.toasterId = store.id;
    document.body.append(badge);
    await badge.updateComplete;
    expect(badge.shadowRoot!.textContent?.trim()).toBe('2');
    all('[data-action=read]')[0]!.click();
    await center.updateComplete;
    expect(store.getUnreadCount()).toBe(1);
    await badge.updateComplete;
    expect(badge.shadowRoot!.textContent?.trim()).toBe('1');
    store.show('Later').dismiss();
    await center.updateComplete;
    expect(all('[part=entry]')).toHaveLength(3);
    badge.max = 1;
    await badge.updateComplete;
    expect(badge.shadowRoot!.textContent?.trim()).toBe('1+');
    badge.remove();
  });

  it('supports keyboard shortcuts: arrows, r, Delete', async () => {
    const { store, center, all } = await mount(3);
    const rows = all('[part=entry]');
    rows[0]!.focus();
    rows[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
    );
    expect(center.shadowRoot!.activeElement).toBe(rows[1]);
    rows[1]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'r', bubbles: true }),
    );
    expect(store.getUnreadCount()).toBe(2);
    rows[1]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }),
    );
    expect(store.getHistory()).toHaveLength(2);
    rows[0]!.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'A', shiftKey: true, bubbles: true }),
    );
    expect(store.getUnreadCount()).toBe(0);
  });

  it('clears after a confirmation step', async () => {
    const { store, center, q } = await mount(2);
    q<HTMLButtonElement>('[data-action=clear]')!.click();
    await center.updateComplete;
    expect(store.getHistory()).toHaveLength(2);
    expect(q('[data-action=clear]')!.textContent?.trim()).toBe('Clear all?');
    q<HTMLButtonElement>('[data-action=clear]')!.click();
    await center.updateComplete;
    expect(store.getHistory()).toHaveLength(0);
  });

  it('filters by type and groups by type', async () => {
    const { center, q, all } = await mount(4);
    const select = q<HTMLSelectElement>('select')!;
    select.value = 'error';
    select.dispatchEvent(new Event('change'));
    await center.updateComplete;
    expect(all('[part=entry]')).toHaveLength(2);
    center.filter = 'all';
    center.groupBy = 'type';
    await center.updateComplete;
    expect(all('[part=group]').map((g) => g.textContent?.trim())).toEqual([
      'error',
      'info',
      'error',
      'info',
    ]);
  });

  it('opens and closes as a popover and renders only a window when virtualised', async () => {
    const { center, q, all } = await mount(5, { placement: 'popover' });
    expect(q('[part=trigger]')!.getAttribute('aria-expanded')).toBe('false');
    q<HTMLButtonElement>('[part=trigger]')!.click();
    await center.updateComplete;
    expect(center.open).toBe(true);
    const big = await mount(300, { virtualize: 'true' });
    expect(all('[part=entry]').length).toBeGreaterThan(0);
    expect(big.all('[part=entry]').length).toBeLessThan(40);
    expect(
      big.center.style.getPropertyValue('--war-toast-center-bottom'),
    ).not.toBe('');
  });
});
