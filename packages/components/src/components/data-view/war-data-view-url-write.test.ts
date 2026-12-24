// The URL is written by the query code, which a plain list does not load up front.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { WarDataView } from './war-data-view.js';

afterEach(() => {
  document.body.replaceChildren();
  history.replaceState(null, '', location.pathname);
});

describe('the query state kept in the URL', () => {
  // The failed load runs first: a module that loaded once stays loaded.
  it('is left alone, with no rejection, when the query code cannot load', async () => {
    const load = vi
      .spyOn(WarDataView.features.query, 'load')
      .mockImplementation(() => Promise.reject(new Error('offline')));
    const view = document.createElement('war-data-view') as WarDataView;
    Object.assign(view, {
      keyField: 'id',
      data: [{ id: 1, name: 'Fig' }],
      urlSync: { enabled: true, mode: 'replace' },
    });
    view.setQueryState({ v: 1, sort: [], search: 'fig', scope: '', facets: {} });
    document.body.append(view);
    await new Promise((done) => setTimeout(done, 100));
    expect(load).toHaveBeenCalled();
    expect(location.search).toBe('');
    load.mockRestore();
  });

  it('is written when it is set before the query code has arrived', async () => {
    history.replaceState(null, '', `${location.pathname}?other=1`);
    const view = document.createElement('war-data-view') as WarDataView;
    Object.assign(view, {
      keyField: 'id',
      data: [{ id: 1, name: 'Fig' }],
      urlSync: { enabled: true, mode: 'replace' },
    });
    view.setQueryState({ v: 1, sort: [], search: 'fig', scope: '', facets: {} });
    document.body.append(view);
    for (let i = 0; i < 40 && !location.search.includes('fig'); i++)
      await new Promise((done) => setTimeout(done, 25));
    expect(location.search).toContain('fig');
    expect(location.search).toContain('other=1');
  });
});
