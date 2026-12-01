import { LitElement } from 'lit';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  readPaletteUrl,
  UrlSyncController,
  writePaletteUrl,
  type UrlSyncMode,
} from './url-sync.js';

class UrlSyncTestHost extends LitElement {}
customElements.define('url-sync-test-host', UrlSyncTestHost);

const BASE = 'https://app.example/';

afterEach(() => {
  document.body.replaceChildren();
  window.history.replaceState(null, '', '/');
});

describe('readPaletteUrl', () => {
  it('reads page and query from the search string', () => {
    expect(readPaletteUrl(`${BASE}?palette=themes&q=dark`)).toEqual({
      page: 'themes',
      query: 'dark',
    });
  });

  it('reads from the hash and honours a custom parameter name', () => {
    expect(readPaletteUrl(`${BASE}#cmd=settings&q=a`, 'cmd')).toEqual({
      page: 'settings',
      query: 'a',
    });
  });

  it('treats an empty value as the root page and an absent parameter as none', () => {
    expect(readPaletteUrl(`${BASE}?palette=`)).toEqual({});
    expect(readPaletteUrl(`${BASE}?other=1`)).toBeUndefined();
  });

  it('returns malicious input as plain text', () => {
    const state = readPaletteUrl(
      `${BASE}?palette=x&q=${encodeURIComponent('<img src=x onerror=alert(1)>')}`,
    );
    expect(state?.query).toBe('<img src=x onerror=alert(1)>');
  });
});

describe('writePaletteUrl', () => {
  it('sets parameters and preserves unrelated ones', () => {
    expect(
      writePaletteUrl(`${BASE}?a=1#top`, 'palette', {
        page: 'themes',
        query: 'dark',
      }),
    ).toBe('/?a=1&palette=themes&q=dark#top');
  });

  it('removes only the palette parameters', () => {
    expect(
      writePaletteUrl(`${BASE}?a=1&palette=themes&q=dark`, 'palette', null),
    ).toBe('/?a=1');
  });

  it('leaves an unrelated q parameter alone when the palette is not in the URL', () => {
    expect(writePaletteUrl(`${BASE}?q=mine`, 'palette', null)).toBe('/?q=mine');
  });
});

function setup(mode: UrlSyncMode, pages?: string[]) {
  const open = vi.fn();
  const close = vi.fn();
  const host = new UrlSyncTestHost();
  const controller = new UrlSyncController(host, {
    mode: () => mode,
    open,
    close,
    pages: pages ? () => pages : undefined,
  });
  document.body.append(host);
  return { open, close, controller };
}

describe('UrlSyncController', () => {
  it('does nothing when off', () => {
    window.history.replaceState(null, '', '/?palette=themes');
    const { open } = setup('off');
    expect(open).not.toHaveBeenCalled();
  });

  it('opens once on mount when reading', () => {
    window.history.replaceState(null, '', '/?palette=themes&q=dark');
    const { open } = setup('read');
    expect(open).toHaveBeenCalledTimes(1);
    expect(open).toHaveBeenCalledWith({ page: 'themes', query: 'dark' });
  });

  it('falls back to the root page for unknown pages', () => {
    window.history.replaceState(null, '', '/?palette=nope&q=x');
    const { open } = setup('read', ['themes']);
    expect(open).toHaveBeenCalledWith({ query: 'x' });
  });

  it('does not react to popstate in read mode', () => {
    const { open } = setup('read');
    window.history.replaceState(null, '', '/?palette=themes');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(open).not.toHaveBeenCalled();
  });

  it('follows popstate in read-write mode and closes when the parameter is gone', () => {
    const { open, close } = setup('read-write');
    window.history.replaceState(null, '', '/?palette=settings');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(open).toHaveBeenCalledWith({ page: 'settings' });
    window.history.replaceState(null, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('writes with replaceState and never adds history entries', () => {
    const { controller } = setup('read-write');
    const length = window.history.length;
    controller.sync({ open: true, page: 'themes', query: 'dark' });
    expect(window.location.search).toBe('?palette=themes&q=dark');
    controller.sync({ open: false });
    expect(window.location.search).toBe('');
    expect(window.history.length).toBe(length);
  });

  it('does not write in read mode', () => {
    const { controller } = setup('read');
    controller.sync({ open: true, page: 'themes' });
    expect(window.location.search).toBe('');
  });
});