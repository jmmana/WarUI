/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unsafe-argument */
import { afterEach, expect, it, vi } from 'vitest';
import './exports.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

it('DATA-A06-F05 load more moves the focus to the first new row without scrolling', async () => {
  const view = document.createElement('war-data-view') as any;
  const load = (request: { offset?: number; pageSize: number }) => {
    const offset = request.offset ?? 0;
    const count = Math.min(request.pageSize, 60 - offset);
    return Promise.resolve({ total: 60, items: Array.from({ length: count }, (_, at) => ({ id: offset + at })) });
  };
  view.keyField = 'id';
  view.paging = { mode: 'loadMore', batchSize: 24, load };
  document.body.append(view);
  const button = () => view.shadowRoot.querySelector('[part="load-more"] button');
  await vi.waitFor(() => expect(view.visibleKeys()).toHaveLength(24));
  await vi.waitFor(() => expect(button()).not.toBeNull());
  const focus = vi.spyOn(HTMLElement.prototype, 'focus');
  button().click();
  await vi.waitFor(() => expect(focus).toHaveBeenCalledWith({ preventScroll: true }));
  expect((focus.mock.contexts.at(-1) as HTMLElement).getAttribute('data-key')).toBe('24');
});
