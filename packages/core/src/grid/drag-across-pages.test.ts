import { describe, expect, it } from 'vitest';
import { createDragAcrossPages } from './drag-across-pages.js';

describe('GRID-A19-F35 drag rows across pages', () => {
  const make = (extra = {}) => {
    const visited: number[] = [];
    const d = createDragAcrossPages({
      rowDragAcrossPages: true,
      pageHoverDelay: 500,
      pageCount: () => 3,
      goToPage: (p) => void visited.push(p),
      ...extra,
    });
    return { d, visited };
  };
  it('switches pages after the hover delay and reports the final position', () => {
    const { d, visited } = make();
    d.begin(['a', 'b'], 0, 4);
    d.hoverPager('next');
    d.tick(499);
    expect(visited).toEqual([]);
    d.tick(1);
    d.tick(500);
    expect(visited).toEqual([1, 2]);
    expect(d.drop(3)).toEqual({ rowIds: ['a', 'b'], page: 2, index: 3 });
  });
  it('stops at the first and last page and ignores hovers when the option is off', () => {
    const { d, visited } = make();
    d.begin(['a'], 2, 0);
    d.hoverPager('next');
    d.tick(2000);
    expect(visited).toEqual([]);
    const off = make({ rowDragAcrossPages: false });
    off.d.begin(['a'], 0, 0);
    off.d.hoverPager('next');
    off.d.tick(5000);
    expect(off.visited).toEqual([]);
  });
  it('returns to the original page on cancel and asks the app for server-side pages', () => {
    const { d, visited } = make();
    d.begin(['a'], 0, 2);
    d.hoverPager('next');
    d.tick(500);
    expect(d.cancel()).toEqual({ page: 0, index: 2 });
    expect(visited).toEqual([1, 0]);
    const requests: number[] = [];
    const server = make({
      serverSide: true,
      onServerPageRequest: (p: number) => requests.push(p),
    });
    server.d.begin(['a'], 0, 0);
    server.d.hoverPager('next');
    server.d.tick(500);
    expect(requests).toEqual([1]);
  });
});
