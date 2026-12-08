import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  $,
  active,
  choose,
  create,
  events,
  press,
  settle,
  type,
} from './select-test-kit.js';
import { WarSelectError } from './select-types.js';

afterEach(() => document.body.replaceChildren());

const multi = (props: Record<string, unknown> = {}) =>
  create({ multiple: true, ...props });

describe('events and API', () => {
  it('SELE-A23-F01 reports value, previous value and source', async () => {
    const el = await create();
    const changes = events(el, 'war-change');
    await choose(el, 'Apple');
    await choose(el, 'Apple');
    el.setValue('cherry');
    expect(changes).toMatchObject([
      { value: 'apple', previousValue: null, source: 'pointer' },
      { value: 'cherry', previousValue: 'apple', source: 'programmatic' },
    ]);
    expect(changes).toHaveLength(2);
  });
  it('SELE-A23-F02 reports why the list closed', async () => {
    const el = await create();
    const closes = events(el, 'war-close');
    el.show();
    await settle(el);
    await press(el, 'Escape');
    el.show();
    el.hide();
    expect(closes).toEqual([{ reason: 'escape' }, { reason: 'api' }]);
  });
  it('SELE-A23-F03 emits focus and blur once', async () => {
    const el = await create({ searchable: true });
    const seen: string[] = [];
    el.on('focus', () => seen.push('focus'));
    el.on('blur', () => seen.push('blur'));
    const outside = document.body.appendChild(document.createElement('input'));
    el.focus();
    el.show();
    await settle(el);
    $(el, 'search').focus();
    outside.focus();
    expect(seen).toEqual(['focus', 'blur']);
  });
  it('SELE-A23-F04 debounces search and aborts the previous one', async () => {
    const el = await create({ searchable: true, searchDebounce: 5 });
    const searches = events<{ query: string; signal: AbortSignal }>(
      el,
      'war-search',
    );
    el.show();
    await settle(el);
    await type(el, 'a');
    await type(el, 'ap');
    await new Promise((r) => setTimeout(r, 20));
    expect(searches.map((s) => s.query)).toEqual(['ap']);
    await type(el, 'apr');
    await new Promise((r) => setTimeout(r, 20));
    expect(searches[0]!.signal.aborted).toBe(true);
  });
  it('SELE-A23-F05 emits scroll-end once per page', async () => {
    const el = await create({ hasMore: true });
    const pages = events(el, 'war-scroll-end');
    el.show();
    await settle(el);
    const list = $(el, 'listbox');
    list.dispatchEvent(new Event('scroll'));
    list.dispatchEvent(new Event('scroll'));
    expect(pages).toEqual([{ page: 1 }]);
    el.options = [...el.options, 'More'];
    await settle(el);
    list.dispatchEvent(new Event('scroll'));
    expect(pages).toHaveLength(2);
  });
  it('SELE-A23-F06 emits create then change', async () => {
    const el = await create({ creatable: true });
    const seen: string[] = [];
    el.on('*', (e) => /create$|change$/.test(e.type) && seen.push(e.type));
    el.search('Kiwi');
    await settle(el);
    await press(el, 'Enter');
    expect(seen).toEqual([
      'war-before-create',
      'war-create',
      'war-before-change',
      'war-change',
    ]);
  });
  it('SELE-A23-F07 reports how a value was removed', async () => {
    const el = await multi({ value: ['apple', 'apricot', 'cherry'] });
    const removed = events<{ method: string }>(el, 'war-remove');
    $(el, 'tag-remove').click();
    await settle(el);
    await press(el, 'Backspace');
    el.deselectValues(['apricot']);
    expect(removed.map((r) => r.method)).toEqual(['chip', 'backspace', 'api']);
  });
  it('SELE-A23-F08 numbers events in order', async () => {
    const el = await create();
    const seen: { name: string; sequence: number; timestamp: number }[] = [];
    el.on('*', (e) => {
      const detail = e.detail as { sequence: number; timestamp: number };
      if (detail)
        seen.push({
          name: e.type,
          sequence: detail.sequence,
          timestamp: detail.timestamp,
        });
    });
    await choose(el, 'Apple');
    const numbers = seen.map((s) => s.sequence);
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
    expect(
      seen.find((s) => s.name === 'war-change')!.timestamp,
    ).toBeGreaterThan(0);
  });
  it('SELE-A23-F09 can veto a change', async () => {
    const el = await create();
    el.addEventListener('war-before-change', (e) => e.preventDefault());
    const changes = events(el, 'war-change');
    await choose(el, 'Apple');
    expect(el.getValue()).toBe(null);
    expect(changes).toEqual([]);
  });
  it('SELE-A23-F10 can veto opening and closing', async () => {
    const el = await create();
    const veto = (e: Event) => e.preventDefault();
    el.addEventListener('war-before-open', veto);
    expect(el.show()).toEqual({ ok: false, reason: 'vetoed' });
    el.removeEventListener('war-before-open', veto);
    el.show();
    el.addEventListener('war-before-close', veto);
    el.hide();
    expect(el.isOpen()).toBe(true);
  });
  it('SELE-A23-F11 transforms text before creating', async () => {
    const el = await create({ creatable: true });
    el.addEventListener('war-before-create', (e) => {
      const detail = (e as CustomEvent).detail as {
        text: string;
        setText(t: string): void;
      };
      detail.setText(detail.text.toLowerCase());
    });
    el.search('KIWI');
    await settle(el);
    await press(el, 'Enter');
    expect(el.getValue()).toBe('kiwi');
  });
  it('SELE-A23-F12 waits for an async veto, with a timeout', async () => {
    const el = await multi({ value: ['apple'], pendingTimeout: 20 });
    let answer: Promise<boolean> = Promise.resolve(false);
    el.addEventListener('war-before-remove', (e) =>
      (
        e as CustomEvent<{ waitUntil(p: Promise<boolean>): void }>
      ).detail.waitUntil(answer),
    );
    const remove = async () => {
      $(el, 'tag-remove').click();
      await new Promise((r) => setTimeout(r, 40));
    };
    await remove();
    expect(el.getValue()).toEqual(['apple']);
    answer = new Promise(() => undefined);
    await remove();
    expect(el.getValue()).toEqual(['apple']);
    answer = Promise.resolve(true);
    await remove();
    expect(el.getValue()).toEqual([]);
  });
  it('SELE-A23-F13 opens, closes and toggles from code', async () => {
    const el = await create();
    expect(el.show()).toEqual({ ok: true });
    el.toggle();
    expect(el.isOpen()).toBe(false);
  });
  it('SELE-A23-F14 focuses, optionally opening, and blurs', async () => {
    const el = await create();
    el.focus({ preventScroll: true, open: true });
    expect(document.activeElement).toBe(el);
    expect(el.isOpen()).toBe(true);
    el.blur();
    expect(document.activeElement).not.toBe(el);
  });
  it('SELE-A23-F15 clears silently or loudly', async () => {
    const el = await create({ value: 'apple' });
    const changes = events(el, 'war-change');
    el.clear({ silent: true });
    expect(el.getValue()).toBe(null);
    expect(changes).toEqual([]);
    el.value = 'apple';
    el.clear();
    expect(changes).toMatchObject([{ reason: 'clear' }]);
  });
  it('SELE-A23-F16 selects by value and reports unknown ones', async () => {
    const el = await multi();
    expect(el.selectValues(['apple', 'nope'])).toMatchObject({
      ok: true,
      notFound: ['nope'],
    });
    el.selectValues(['cherry'], { mode: 'replace' });
    expect(el.getValue()).toEqual(['cherry']);
    el.deselectValues(['cherry']);
    expect(el.getValue()).toEqual([]);
  });
  it('SELE-A23-F17 scrolls to an option', async () => {
    const el = await create();
    el.show();
    await settle(el);
    expect(el.scrollToValue('cherry', { align: 'center' })).toBe(true);
    await settle(el);
    expect(active(el)).toBe('Cherry');
    expect(el.scrollToValue('nope')).toBe(false);
  });
  it('SELE-A23-F18 refreshes and reports dropped values', async () => {
    let rows = ['x', 'y'];
    const el = await multi({ loader: () => Promise.resolve(rows) });
    el.show();
    await settle(el);
    el.selectValues(['x', 'y']);
    rows = ['y'];
    await expect(el.refresh()).resolves.toEqual({ droppedValues: ['x'] });
    await el.refresh({ keepSelection: false });
    expect(el.getValue()).toEqual(['y']);
  });
  it('SELE-A23-F19 answers state queries', async () => {
    const el = await create({ searchable: true, value: 'apple' });
    el.search('ch');
    await settle(el);
    expect(el.getQuery()).toBe('ch');
    expect(el.getSelectedOptions()).toMatchObject([{ value: 'apple' }]);
    expect(el.getActiveOption()).toMatchObject({ value: 'cherry' });
    expect(el.getOptions()).toHaveLength(4);
  });
  it('SELE-A23-F20 moves the highlight without choosing', async () => {
    const el = await create();
    const moves = events<{ value: string }>(el, 'war-highlight-change');
    el.show();
    await settle(el);
    el.highlightNext();
    await settle(el);
    el.highlightPrevious();
    await settle(el);
    el.setActiveOption('cherry');
    await settle(el);
    el.highlightFirst();
    await settle(el);
    expect(moves.map((m) => m.value)).toEqual([
      'apple',
      'apricot',
      'apple',
      'cherry',
      'apple',
    ]);
    expect(el.getValue()).toBe(null);
  });
  it('SELE-A23-F21 adds and removes listeners', async () => {
    const el = await create();
    const handler = vi.fn();
    const once = vi.fn();
    el.on('open', handler);
    el.once('open', once);
    el.show();
    el.hide();
    el.show();
    el.off('open', handler);
    el.hide();
    el.show();
    expect(handler).toHaveBeenCalledTimes(2);
    expect(once).toHaveBeenCalledTimes(1);
  });
  it('SELE-A23-F22 reports why locked methods did nothing', async () => {
    const el = await create({ readonly: true, value: 'apple' });
    expect(el.clear()).toEqual({ ok: false, reason: 'readonly' });
    el.readonly = false;
    el.disabled = true;
    expect(el.show().reason).toBe('disabled');
    expect(el.selectValues(['cherry'], { force: true }).ok).toBe(true);
  });
  it('SELE-A23-F23 changes in bulk with one event', async () => {
    const el = await multi({ maxSelected: 2 });
    const changes = events<{ added: unknown[] }>(el, 'war-change');
    el.selectAllOptions();
    expect(changes).toHaveLength(1);
    expect(changes[0]!.added).toHaveLength(2);
    el.invertSelection();
    expect(el.getValue()).toEqual(['cherry']);
    el.deselectAll();
    expect(changes).toHaveLength(3);
  });
  it('SELE-A23-F24 throws a typed error for bad arguments', async () => {
    const el = await multi();
    expect(() => el.selectValues('apple' as never)).toThrow(WarSelectError);
    try {
      el.deselectValues(null as never);
    } catch (error) {
      expect((error as WarSelectError).code).toBe('invalid-argument');
    }
  });
  it('SELE-A23-F25 announces ready and destroy', async () => {
    const el = await create();
    await el.whenReady();
    const gone = events(el, 'war-destroy');
    el.destroy();
    expect(el.isConnected).toBe(false);
    expect(gone).toHaveLength(1);
  });
});
