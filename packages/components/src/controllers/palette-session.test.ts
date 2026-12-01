import { describe, expect, it, vi } from 'vitest';
import {
  PaletteSession,
  type PaletteSessionOptions,
} from './palette-session.js';

const pages: PaletteSessionOptions['pages'] = {
  themes: { title: 'Themes' },
  projects: { title: 'Projects' },
  'projects-recent': { title: 'Recent', parent: 'projects' },
  orphan: { title: 'Orphan', parent: 'missing' },
};

function make(extra: PaletteSessionOptions = {}) {
  const onQueryChange = vi.fn();
  const onPageChange = vi.fn();
  const onClose = vi.fn();
  const onAnnounce = vi.fn();
  const onFocusInput = vi.fn();
  const warn = vi.fn();
  const session = new PaletteSession({
    pages,
    warn,
    onQueryChange,
    onPageChange,
    onClose,
    onAnnounce,
    onFocusInput,
    ...extra,
  });
  return {
    session,
    onQueryChange,
    onPageChange,
    onClose,
    onAnnounce,
    onFocusInput,
    warn,
  };
}

describe('PaletteSession open with a prefilled query (F16)', () => {
  it('applies the query before the open notification and fires queryChange once', () => {
    const seen: string[] = [];
    const ref: { session?: PaletteSession } = {};
    const { session, onQueryChange } = make({
      onOpenChange: (open) => {
        if (open) seen.push(ref.session?.query ?? '');
      },
    });
    ref.session = session;
    session.open({ query: 'deploy' });
    expect(seen).toEqual(['deploy']);
    expect(onQueryChange).toHaveBeenCalledTimes(1);
    expect(onQueryChange).toHaveBeenCalledWith({
      query: 'deploy',
      source: 'open',
    });
  });

  it('replaces the query when already open', () => {
    const { session, onQueryChange } = make();
    session.open({ query: 'one' });
    session.open({ query: 'two' });
    expect(session.query).toBe('two');
    expect(onQueryChange).toHaveBeenLastCalledWith({
      query: 'two',
      source: 'open',
    });
  });

  it('keeps the current query when reopened without one while open', () => {
    const { session } = make();
    session.open({ query: 'keep' });
    session.open();
    expect(session.query).toBe('keep');
  });

  it('truncates to maxQueryLength', () => {
    const { session } = make({ maxQueryLength: 4 });
    session.open({ query: 'abcdefgh' });
    expect(session.query).toBe('abcd');
  });

  it('does not split a surrogate pair when truncating', () => {
    const { session } = make({ maxQueryLength: 2 });
    session.open({ query: 'a😀' });
    expect(session.query).toBe('a');
  });

  it('preserves whitespace as typed', () => {
    const { session } = make();
    session.open({ query: '  hi  ' });
    expect(session.query).toBe('  hi  ');
    session.close();
    session.open({ query: '   ' });
    expect(session.query).toBe('   ');
  });

  it('places the caret at the end or selects the text', () => {
    const { session, onFocusInput } = make();
    session.open({ query: 'deploy' });
    expect(session.selection).toEqual({ start: 6, end: 6 });
    expect(onFocusInput).toHaveBeenLastCalledWith(false);
    session.close();
    session.open({ query: 'deploy', selectQuery: true });
    expect(session.selection).toEqual({ start: 0, end: 6 });
    expect(onFocusInput).toHaveBeenLastCalledWith(true);
  });

  it('honours selectQueryOnOpen', () => {
    const { session } = make({ selectQueryOnOpen: true });
    session.open({ query: 'abc' });
    expect(session.selection).toEqual({ start: 0, end: 3 });
  });

  it('announces the result count for the prefilled query', () => {
    const { session, onAnnounce } = make({ resultCount: () => 3 });
    session.open({ query: 'deploy' });
    expect(onAnnounce).toHaveBeenCalledWith('3 results');
  });

  it('starts empty after close', () => {
    const { session } = make();
    session.open({ query: 'x' });
    session.close();
    session.open();
    expect(session.query).toBe('');
  });
});

describe('PaletteSession open on a page (F17)', () => {
  it('opens on a nested page with seeded history and pageChange source open', () => {
    const { session, onPageChange } = make();
    session.open({ page: 'projects-recent' });
    expect(session.page).toBe('projects-recent');
    expect(session.path).toEqual(['root', 'projects', 'projects-recent']);
    expect(session.breadcrumb).toEqual(['Commands', 'Projects', 'Recent']);
    expect(onPageChange).toHaveBeenCalledTimes(1);
    expect(onPageChange.mock.calls[0]?.[0]).toMatchObject({
      page: 'projects-recent',
      source: 'open',
    });
  });

  it('falls back to root with a warning for unknown pages', () => {
    const { session, onPageChange, warn } = make();
    session.open({ page: 'nope' });
    expect(session.page).toBe('root');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it('seeds history from root when an intermediate page is missing', () => {
    const { session, warn } = make();
    session.open({ page: 'orphan' });
    expect(session.path).toEqual(['root', 'orphan']);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('combines page and query', () => {
    const { session } = make();
    session.open({ page: 'themes', query: 'dark' });
    expect(session.page).toBe('themes');
    expect(session.query).toBe('dark');
  });

  it('includes the page title in the accessible name', () => {
    const { session } = make();
    session.open();
    expect(session.accessibleName).toBe('Command palette');
    session.open({ page: 'themes' });
    expect(session.accessibleName).toBe('Command palette: Themes');
  });

  it('goes up one level on back when the query is empty', () => {
    const { session, onPageChange } = make();
    session.open({ page: 'projects-recent' });
    expect(session.back()).toBe('page');
    expect(session.page).toBe('projects');
    expect(onPageChange).toHaveBeenLastCalledWith({
      page: 'projects',
      path: ['root', 'projects'],
      source: 'back',
    });
  });

  it('does not go back while the query has text', () => {
    const { session } = make();
    session.open({ page: 'themes', query: 'a' });
    expect(session.back()).toBe('none');
    expect(session.page).toBe('themes');
  });

  it('closes instead of going back when allowBackToRoot is false', () => {
    const { session, onClose } = make({ allowBackToRoot: false });
    session.open({ page: 'themes' });
    expect(session.back()).toBe('closed');
    expect(session.isOpen).toBe(false);
    expect(onClose).toHaveBeenCalledWith('back');
  });

  it('reports a loading state for asynchronous pages', async () => {
    let resolve: () => void = () => undefined;
    const load = vi.fn(
      () => new Promise<void>((done) => (resolve = done)),
    );
    const onLoadingChange = vi.fn();
    const { session } = make({
      pages: { slow: { title: 'Slow', load } },
      onLoadingChange,
    });
    session.open({ page: 'slow', pageParams: { id: 1 } });
    expect(session.loading).toBe(true);
    await Promise.resolve();
    expect(load).toHaveBeenCalledWith({ id: 1 });
    resolve();
    await new Promise((done) => setTimeout(done, 0));
    expect(session.loading).toBe(false);
    expect(onLoadingChange).toHaveBeenNthCalledWith(1, true);
    expect(onLoadingChange).toHaveBeenNthCalledWith(2, false);
  });
});

describe('PaletteSession hotkeyWhenOpen (F18)', () => {
  function openNested(options: PaletteSessionOptions = {}) {
    const ctx = make(options);
    ctx.session.open({ page: 'projects-recent', query: 'rel' });
    ctx.onQueryChange.mockClear();
    ctx.onPageChange.mockClear();
    return ctx;
  }

  it('opens the palette when closed', () => {
    const { session } = make();
    const event = { preventDefault: vi.fn() };
    expect(session.handleHotkey(event)).toBe('opened');
    expect(session.isOpen).toBe(true);
    expect(event.preventDefault).toHaveBeenCalled();
  });

  it("'toggle' closes with reason hotkey (default)", () => {
    const { session, onClose } = openNested();
    expect(session.handleHotkey()).toBe('toggle');
    expect(session.isOpen).toBe(false);
    expect(onClose).toHaveBeenCalledWith('hotkey');
  });

  it("'refocus' focuses and selects the query text", () => {
    const { session, onFocusInput } = openNested({ hotkeyWhenOpen: 'refocus' });
    session.handleHotkey();
    expect(session.isOpen).toBe(true);
    expect(session.selection).toEqual({ start: 0, end: 3 });
    expect(onFocusInput).toHaveBeenLastCalledWith(true);
  });

  it("'reset' clears the query, returns to root and announces the page change", () => {
    const { session, onQueryChange, onPageChange, onAnnounce } = openNested({
      hotkeyWhenOpen: 'reset',
    });
    session.handleHotkey();
    expect(session.query).toBe('');
    expect(session.page).toBe('root');
    expect(onQueryChange).toHaveBeenCalledWith({ query: '', source: 'reset' });
    expect(onPageChange.mock.calls[0]?.[0]).toMatchObject({
      page: 'root',
      source: 'reset',
    });
    expect(onAnnounce).toHaveBeenCalledWith('Showing Commands');
  });

  it("'ignore' does nothing but still calls preventDefault", () => {
    const { session, onClose } = openNested({ hotkeyWhenOpen: 'ignore' });
    const event = { preventDefault: vi.fn() };
    session.handleHotkey(event);
    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(session.isOpen).toBe(true);
    expect(session.query).toBe('rel');
    expect(session.page).toBe('projects-recent');
    expect(onClose).not.toHaveBeenCalled();
  });

  it('lets a per-binding override win over hotkeyWhenOpen', () => {
    const { session } = openNested({ hotkeyWhenOpen: 'toggle' });
    expect(session.handleHotkey(undefined, 'reset')).toBe('reset');
    expect(session.isOpen).toBe(true);
    expect(session.page).toBe('root');
  });
});