import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarDataView } from './war-data-view.js';
import './war-data-view.js';

afterEach(() => document.body.replaceChildren());

describe('war-data-view virtual engine from the component entry', () => {
  it('applies a transaction asked for before its code is there', async () => {
    const view = document.createElement(
      'war-data-view',
    ) as unknown as WarDataView;
    Object.assign(view, { keyField: 'id', data: [{ id: 1, name: 'one' }] });
    document.body.append(view);
    await view.updateComplete;
    view.applyTransaction({ add: [{ id: 2, name: 'two' }] });
    await vi.waitFor(() => expect(view.data).toHaveLength(2));
    expect(view.applyTransaction({ remove: [1] }).removed).toBe(1);
  });
});
