/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument */
import { afterEach, expect, it, vi } from 'vitest';
import './exports.js';

afterEach(() => document.body.replaceChildren());

it('DATA-A06-F16 an aborted prefetch is asked for again and does not free the newer request', async () => {
  /** The requests still open, and what makes each one fail once its signal has aborted. */
  const open: { page: number; signal: AbortSignal; fail: () => void }[] = [];
  const load = vi.fn(({ page }: { page: number }, signal: AbortSignal) => {
    const answer = { total: 100, items: [{ id: page }] };
    if (page === 5 || page === 1) return Promise.resolve(answer);
    return new Promise<typeof answer>((_, reject) => {
      open.push({ page, signal, fail: () => reject(new DOMException('aborted', 'AbortError')) });
    });
  });
  const view = document.createElement('war-data-view') as any;
  view.keyField = 'id';
  view.paging = { pageSize: 10, load, prefetch: { pages: 2, maxConcurrent: 2 } };
  document.body.append(view);
  await vi.waitFor(() => expect(view.visibleKeys()).toEqual([1]));
  view.goToPagerPage(5);
  await vi.waitFor(() => expect(view.visibleKeys()).toEqual([5]));

  /** The pages a scroll in this direction sends a request for. */
  const scroll = (direction: 1 | -1) => {
    load.mockClear();
    view.prefetch(direction);
    return load.mock.calls.map(([request]) => request.page);
  };
  expect(scroll(1)).toEqual([6, 7]);
  expect(scroll(-1)).toEqual([4, 3]);
  expect(scroll(1)).toEqual([6, 7]);
  // The requests that were turned back from fail late, as a fetch does.
  open.filter((request) => request.signal.aborted).forEach((request) => request.fail());
  await new Promise((resolve) => setTimeout(resolve));

  // Both pages are still in flight: nothing is asked for twice.
  expect(scroll(1)).toEqual([]);
  expect(open.filter((request) => !request.signal.aborted).map((request) => request.page)).toEqual([6, 7]);
  // A page whose request was only aborted is asked for again.
  expect(scroll(-1)).toEqual([4, 3]);
});
