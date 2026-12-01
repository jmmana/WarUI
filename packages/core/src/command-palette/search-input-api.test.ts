import { describe, expect, it, vi } from 'vitest';
import {
  SearchInputApi,
  type SearchInputApiOptions,
  type SearchInputElement,
} from './search-input-api.js';

function fakeInput(value = '') {
  return { value, focus: vi.fn(), blur: vi.fn(), select: vi.fn() };
}

function create(
  input: SearchInputElement | null,
  extra: Partial<SearchInputApiOptions> = {},
) {
  const onQueryChange = vi.fn();
  const onSearch = vi.fn();
  const api = new SearchInputApi({
    getInput: () => input,
    onQueryChange,
    onSearch,
    ...extra,
  });
  return { api, onQueryChange, onSearch };
}

describe('SearchInputApi focus methods', () => {
  it('focuses without scrolling, blurs and selects', () => {
    const input = fakeInput('abc');
    const { api } = create(input);
    api.focus();
    api.select();
    api.blur();
    expect(input.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(input.select).toHaveBeenCalledTimes(1);
    expect(input.blur).toHaveBeenCalledTimes(1);
  });

  it('select on an empty input does not throw', () => {
    const input = fakeInput('');
    const { api } = create(input);
    expect(() => api.select()).not.toThrow();
    expect(input.select).toHaveBeenCalled();
  });

  it('does nothing while no input is rendered', () => {
    const { api } = create(null);
    expect(() => {
      api.focus();
      api.blur();
      api.select();
    }).not.toThrow();
  });
});

describe('SearchInputApi uncontrolled', () => {
  it('setQuery updates the value, emits programmatic and triggers a search', () => {
    const input = fakeInput();
    const { api, onQueryChange, onSearch } = create(input);
    api.setQuery('hello');
    expect(input.value).toBe('hello');
    expect(api.getQuery()).toBe('hello');
    expect(onQueryChange).toHaveBeenCalledWith('hello', {
      reason: 'programmatic',
      mode: null,
      previousQuery: '',
    });
    expect(onSearch).toHaveBeenCalledWith('hello', null);
  });

  it('getQuery reflects text typed into the input', () => {
    const input = fakeInput();
    const { api } = create(input);
    input.value = 'typed';
    expect(api.getQuery()).toBe('typed');
  });

  it('clear empties the query', () => {
    const input = fakeInput('abc');
    const { api, onQueryChange } = create(input);
    api.clear();
    expect(api.getQuery()).toBe('');
    expect(onQueryChange).toHaveBeenCalledWith(
      '',
      expect.objectContaining({ reason: 'programmatic' }),
    );
  });

  it('does not emit when nothing changes', () => {
    const { api, onQueryChange, onSearch } = create(fakeInput('a'));
    api.setQuery('a');
    expect(onQueryChange).not.toHaveBeenCalled();
    expect(onSearch).not.toHaveBeenCalled();
  });

  it('setQuery with a mode activates it', () => {
    const { api, onQueryChange } = create(fakeInput());
    api.setQuery('main', { mode: '@' });
    expect(api.mode).toBe('@');
    expect(onQueryChange).toHaveBeenCalledWith(
      'main',
      expect.objectContaining({ mode: '@' }),
    );
  });
});

describe('SearchInputApi controlled', () => {
  it('setQuery only emits onQueryChange', () => {
    const input = fakeInput('start');
    const { api, onQueryChange, onSearch } = create(input, { value: 'start' });
    api.setQuery('hello');
    expect(api.getQuery()).toBe('start');
    expect(input.value).toBe('start');
    expect(onSearch).not.toHaveBeenCalled();
    expect(onQueryChange).toHaveBeenCalledWith('hello', {
      reason: 'programmatic',
      mode: null,
      previousQuery: 'start',
    });
    api.update({ value: 'hello' });
    expect(api.getQuery()).toBe('hello');
  });

  it('does not change a controlled mode', () => {
    const { api, onQueryChange } = create(fakeInput(), { value: '', mode: null });
    api.open({ mode: '@' });
    expect(api.mode).toBeNull();
    expect(onQueryChange).toHaveBeenCalledWith(
      '',
      expect.objectContaining({ mode: '@' }),
    );
  });
});

describe('SearchInputApi open', () => {
  it('activates the mode without typing the prefix and focuses', () => {
    const input = fakeInput();
    const onOpen = vi.fn();
    const { api } = create(input, { onOpen });
    api.open({ mode: '@' });
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(api.mode).toBe('@');
    expect(api.getQuery()).toBe('');
    expect(input.focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('applies an initial query', () => {
    const { api } = create(fakeInput());
    api.open({ mode: '>', query: 'theme' });
    expect(api.getQuery()).toBe('theme');
  });

  it('focuses once the input is rendered when it was closed', () => {
    const input = fakeInput();
    let rendered: SearchInputElement | null = null;
    const api = new SearchInputApi({ getInput: () => rendered });
    api.open({ mode: '@' });
    rendered = input;
    expect(input.focus).not.toHaveBeenCalled();
    api.notifyInputMounted();
    expect(input.focus).toHaveBeenCalledWith({ preventScroll: true });
  });
});

describe('SearchInputApi IME composition', () => {
  it('defers setQuery until the composition ends', () => {
    const { api, onQueryChange } = create(fakeInput());
    api.compositionStart();
    api.setQuery('first');
    api.setQuery('final');
    expect(onQueryChange).not.toHaveBeenCalled();
    expect(api.getQuery()).toBe('');
    api.compositionEnd();
    expect(onQueryChange).toHaveBeenCalledTimes(1);
    expect(api.getQuery()).toBe('final');
  });
});

describe('SearchInputApi unmounted instance', () => {
  it('is a no-op and warns in development', () => {
    const input = fakeInput('keep');
    const onWarn = vi.fn();
    const { api, onQueryChange } = create(input, { development: true, onWarn });
    api.dispose();
    api.focus();
    api.blur();
    api.select();
    api.clear();
    api.setQuery('x');
    api.open({ mode: '@' });
    expect(api.getQuery()).toBe('');
    expect(input.focus).not.toHaveBeenCalled();
    expect(input.value).toBe('keep');
    expect(onQueryChange).not.toHaveBeenCalled();
    expect(onWarn).toHaveBeenCalledTimes(7);
    expect(onWarn.mock.calls[0]?.[0]).toContain('focus()');
  });

  it('stays silent outside development', () => {
    const onWarn = vi.fn();
    const { api } = create(fakeInput(), { onWarn });
    api.dispose();
    api.focus();
    expect(onWarn).not.toHaveBeenCalled();
  });

  it('drops a deferred query on dispose', () => {
    const { api, onQueryChange } = create(fakeInput());
    api.compositionStart();
    api.setQuery('late');
    api.dispose();
    api.compositionEnd();
    expect(onQueryChange).not.toHaveBeenCalled();
  });
});