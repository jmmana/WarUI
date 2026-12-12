import { describe, expect, it } from 'vitest';
import {
  createPaginationHub,
  type PagerPaginationState,
} from './custom-pager.js';

describe('GRID-A19-F37 custom pager', () => {
  it('gives a custom pager the state and lets it change page and size', () => {
    const hub = createPaginationHub({ totalRows: 95, pageSize: 10 });
    let last: PagerPaginationState | undefined;
    hub.attach({ render: (s) => void (last = s) });
    expect(last).toMatchObject({ page: 0, pageCount: 10 });
    hub.commands.goToPage(4);
    hub.commands.setPageSize(20);
    expect(last).toMatchObject({ page: 2, pageSize: 20, pageCount: 5 });
    hub.commands.goToPage(99);
    expect(hub.getPaginationState().page).toBe(4);
  });
  it('keeps several pagers and parts in sync, with announcements and persistence', () => {
    const announced: string[] = [];
    const saved: number[] = [];
    const hub = createPaginationHub({
      totalRows: 50,
      announce: (m) => void announced.push(m),
      persist: (s) => void saved.push(s.page),
    });
    const seen: number[][] = [[], []];
    hub.attach({ render: (s) => void seen[0]!.push(s.page), part: 'buttons' });
    const detach = hub.attach({
      render: (s) => void seen[1]!.push(s.page),
      part: 'info',
    });
    hub.commands.goToPage(1);
    detach();
    hub.commands.goToPage(2);
    expect(seen).toEqual([
      [0, 1, 2],
      [0, 1],
    ]);
    expect(announced).toEqual(['Page 2', 'Page 3']);
    expect(saved).toEqual([1, 2]);
  });
  it('handles unknown totals and ignores commands after the grid is destroyed', () => {
    const hub = createPaginationHub({});
    expect(hub.getPaginationState()).toMatchObject({
      totalRows: null,
      pageCount: null,
    });
    hub.commands.goToPage(7);
    expect(hub.getPaginationState().page).toBe(7);
    hub.destroy();
    hub.commands.goToPage(1);
    expect(hub.getPaginationState().page).toBe(7);
    expect(hub.attached()).toBe(0);
  });
});
