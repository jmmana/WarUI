import { describe, expect, it, vi } from 'vitest';
import { QueryInput } from './query-input.js';

describe('uncontrolled query (COMM-A03-F04)', () => {
  it('seeds defaultQuery on first open with the caret at the end', () => {
    const query = new QueryInput({ defaultQuery: 'install' });
    query.open();
    expect(query.value).toBe('install');
    expect(query.caret).toBe(7);
  });

  it('does not overwrite user input when defaultQuery changes while open', () => {
    const query = new QueryInput({ defaultQuery: 'install' });
    query.open();
    query.change('instal');
    query.update({ defaultQuery: 'other' });
    expect(query.value).toBe('instal');
  });

  it('fires onQueryChange for every user edit', () => {
    const onQueryChange = vi.fn();
    const query = new QueryInput({ defaultQuery: 'a', onQueryChange });
    query.open();
    query.change('ab');
    query.change('abc', 'paste');
    expect(onQueryChange).toHaveBeenNthCalledWith(1, 'ab', {
      reason: 'input',
      previous: 'a',
    });
    expect(onQueryChange).toHaveBeenNthCalledWith(2, 'abc', {
      reason: 'paste',
      previous: 'ab',
    });
  });

  it('keeps the last query on reopen when resetQueryOnClose is off', () => {
    const query = new QueryInput({ defaultQuery: 'install' });
    query.open();
    query.change('theme');
    query.close();
    query.open();
    expect(query.value).toBe('theme');
    expect(query.caret).toBe(5);
  });

  it('restores defaultQuery on reopen when resetQueryOnClose is on', () => {
    const query = new QueryInput({
      defaultQuery: 'install',
      resetQueryOnClose: true,
    });
    query.open();
    query.change('theme');
    query.close();
    query.open();
    expect(query.value).toBe('install');
  });

  it('activates a prefix mode from a prefixed defaultQuery', () => {
    const query = new QueryInput({
      defaultQuery: '>toggle',
      prefixes: ['>', '@'],
    });
    query.open();
    expect(query.mode).toEqual({ prefix: '>', text: 'toggle' });
  });

  it('truncates defaultQuery to maxLength', () => {
    const query = new QueryInput({ defaultQuery: 'installation', maxLength: 7 });
    query.open();
    expect(query.value).toBe('install');
  });
});

describe('controlled query (COMM-A03-F05)', () => {
  it('displays the prop and only proposes changes', () => {
    const onQueryChange = vi.fn();
    const query = new QueryInput({ query: 'abc', onQueryChange });
    query.open();
    expect(query.value).toBe('abc');
    query.change('abcd', 'input');
    expect(query.value).toBe('abc');
    expect(onQueryChange).toHaveBeenCalledWith('abcd', {
      reason: 'input',
      previous: 'abc',
    });
    query.update({ query: 'abcd' });
    expect(query.value).toBe('abcd');
  });

  it('reports the change reason', () => {
    const onQueryChange = vi.fn();
    const query = new QueryInput({ query: 'abc', onQueryChange });
    query.clear();
    expect(onQueryChange).toHaveBeenCalledWith('', {
      reason: 'clear',
      previous: 'abc',
    });
    query.setQuery('x');
    expect(onQueryChange).toHaveBeenLastCalledWith('x', {
      reason: 'programmatic',
      previous: 'abc',
    });
  });

  it('preserves the caret when the handler transforms without changing length', () => {
    const query = new QueryInput({ query: 'abcd' });
    query.change('abXcd', 'input', 3);
    query.update({ query: 'ABXCD' });
    expect(query.value).toBe('ABXCD');
    expect(query.caret).toBe(3);
  });

  it('keeps the value when the host rejects the change', () => {
    const query = new QueryInput({ query: 'abc' });
    query.change('abcd', 'input', 4);
    expect(query.value).toBe('abc');
    expect(query.caret).toBe(3);
  });

  it('applies an asynchronous update after a microtask', async () => {
    const query = new QueryInput({
      query: 'ab',
      onQueryChange: (value) => {
        void Promise.resolve().then(() => query.update({ query: value }));
      },
    });
    query.change('abc', 'input', 3);
    await Promise.resolve();
    await Promise.resolve();
    expect(query.value).toBe('abc');
    expect(query.caret).toBe(3);
  });

  it('warns once per switch between controlled and uncontrolled', () => {
    const warn = vi.fn();
    const query = new QueryInput({ query: 'a', warn });
    query.update({ query: 'b' });
    expect(warn).not.toHaveBeenCalled();
    query.update({ query: undefined });
    expect(warn).toHaveBeenCalledTimes(1);
    expect(query.controlled).toBe(false);
    expect(query.value).toBe('b');
    query.update({ query: 'c' });
    expect(warn).toHaveBeenCalledTimes(2);
  });

  it('treats null mid-session as uncontrolled and keeps the last value', () => {
    const warn = vi.fn();
    const query = new QueryInput({ query: 'keep', warn });
    query.update({ query: null });
    expect(query.value).toBe('keep');
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('defers external updates until composition ends', () => {
    const query = new QueryInput({ query: 'a' });
    query.compositionStart();
    query.update({ query: 'ab' });
    expect(query.value).toBe('a');
    query.compositionEnd();
    expect(query.value).toBe('ab');
  });
});