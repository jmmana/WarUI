import { describe, expect, it, vi } from 'vitest';
import { PrefixInputModel } from './prefix-input-model.js';
import { PrefixModeRegistry } from './prefix-modes.js';

function registry(): PrefixModeRegistry {
  return new PrefixModeRegistry({
    placeholder: 'Search',
    modes: [
      { id: 'symbols', prefix: '@', label: 'Symbols', placeholder: 'Symbol' },
      { id: 'tags', prefix: '#', label: 'Tags', emptyText: 'No tags' },
    ],
  });
}

describe('PrefixInputModel help selection', () => {
  it('inserts the prefix plus a space in inline mode', () => {
    const onQueryChange = vi.fn();
    const model = new PrefixInputModel(registry(), { onQueryChange });
    model.setInput('?');
    expect(model.helpVisible).toBe(true);
    model.selectHelp('@');
    expect(model.query).toBe('@ ');
    expect(model.inputValue).toBe('@ ');
    expect(model.activeMode?.id).toBe('symbols');
    expect(model.helpVisible).toBe(false);
    expect(onQueryChange).toHaveBeenLastCalledWith('@ ');
  });

  it('turns the prefix into a badge in badge mode', () => {
    const model = new PrefixInputModel(registry(), { prefixDisplay: 'badge' });
    model.selectHelp('#');
    expect(model.inputValue).toBe('');
    expect(model.badge?.label).toBe('Tags');
    expect(model.query).toBe('# '.trimEnd());
  });
});

describe('PrefixInputModel registry changes', () => {
  it('falls back to the default mode when the active mode is removed', () => {
    const onModeChange = vi.fn();
    const reg = registry();
    const model = new PrefixInputModel(reg, {
      prefixDisplay: 'badge',
      onModeChange,
    });
    model.setInput('@');
    expect(model.placeholder).toBe('Symbol');
    reg.unregister('symbols');
    expect(model.activeMode).toBeUndefined();
    expect(model.badge).toBeUndefined();
    expect(model.placeholder).toBe('Search');
    expect(onModeChange).toHaveBeenLastCalledWith({
      mode: undefined,
      previous: 'symbols',
      source: 'registry',
    });
  });

  it('falls back in inline mode as well', () => {
    const reg = registry();
    const model = new PrefixInputModel(reg);
    model.setInput('@ren');
    reg.unregister('symbols');
    expect(model.activeMode).toBeUndefined();
    expect(model.placeholder).toBe('Search');
  });

  it('shows each mode empty text only while it is active', () => {
    const model = new PrefixInputModel(registry());
    model.setInput('#x');
    expect(model.emptyText).toBe('No tags');
    model.setInput('x');
    expect(model.emptyText).toBe('');
  });
});

describe('PrefixInputModel badge mode', () => {
  it('excludes the prefix from the input but reports the full query', () => {
    const onQueryChange = vi.fn();
    const onModeChange = vi.fn();
    const model = new PrefixInputModel(registry(), {
      prefixDisplay: 'badge',
      onQueryChange,
      onModeChange,
    });
    model.setInput('#');
    expect(model.inputValue).toBe('');
    expect(model.badge).toEqual({ id: 'tags', label: 'Tags', prefix: '#' });
    expect(model.description).toBe('Mode: Tags');
    expect(onModeChange).toHaveBeenCalledWith({
      mode: 'tags',
      previous: undefined,
      source: 'input',
    });
    model.setInput('bug');
    expect(model.inputValue).toBe('bug');
    expect(model.term).toBe('bug');
    expect(onQueryChange).toHaveBeenLastCalledWith('#bug');
  });

  it('treats a prefix typed inside an active badge as text', () => {
    const model = new PrefixInputModel(registry(), { prefixDisplay: 'badge' });
    model.setInput('@');
    model.setInput('#x');
    expect(model.activeMode?.id).toBe('symbols');
    expect(model.query).toBe('@#x');
  });

  it('accepts a controlled query with a prefix without echoing it', () => {
    const onQueryChange = vi.fn();
    const model = new PrefixInputModel(registry(), {
      prefixDisplay: 'badge',
      onQueryChange,
    });
    model.setQuery('#bug');
    expect(model.badge?.id).toBe('tags');
    expect(model.inputValue).toBe('bug');
    expect(model.query).toBe('#bug');
    expect(onQueryChange).not.toHaveBeenCalled();
  });

  it('keeps the full query when the display changes', () => {
    const model = new PrefixInputModel(registry(), { query: '#bug' });
    expect(model.inputValue).toBe('#bug');
    model.setDisplay('badge');
    expect(model.inputValue).toBe('bug');
    expect(model.query).toBe('#bug');
    model.setDisplay('inline');
    expect(model.inputValue).toBe('#bug');
  });
});

describe('PrefixInputModel backspace', () => {
  function badged(): PrefixInputModel {
    const model = new PrefixInputModel(registry(), { prefixDisplay: 'badge' });
    model.setInput('#');
    return model;
  }

  it('exits the mode at caret 0 without a selection', () => {
    const onModeChange = vi.fn();
    const model = new PrefixInputModel(registry(), {
      prefixDisplay: 'badge',
      onModeChange,
    });
    model.setInput('@');
    expect(model.backspace({ start: 0, end: 0 })).toBe(true);
    expect(model.badge).toBeUndefined();
    expect(model.query).toBe('');
    expect(model.announcement).toBe('Exited Symbols mode');
    expect(onModeChange).toHaveBeenLastCalledWith({
      mode: undefined,
      previous: 'symbols',
      source: 'backspace',
    });
  });

  it('only deletes characters while the caret is inside the term', () => {
    const model = badged();
    model.setInput('bug');
    expect(model.backspace({ start: 3, end: 3 })).toBe(false);
    expect(model.badge?.id).toBe('tags');
  });

  it('keeps the badge when text is selected from position 0', () => {
    const model = badged();
    model.setInput('bug');
    expect(model.backspace({ start: 0, end: 3 })).toBe(false);
    expect(model.badge?.id).toBe('tags');
  });

  it('does nothing in inline mode or without a mode', () => {
    const inline = new PrefixInputModel(registry());
    inline.setInput('@');
    expect(inline.backspace({ start: 0, end: 0 })).toBe(false);
    const none = new PrefixInputModel(registry(), { prefixDisplay: 'badge' });
    expect(none.backspace({ start: 0, end: 0 })).toBe(false);
  });
});

describe('PrefixInputModel clearExitsMode', () => {
  it('leaves the mode on clear by default', () => {
    const model = new PrefixInputModel(registry(), { prefixDisplay: 'badge' });
    model.setInput('#');
    model.setInput('bug');
    model.clear();
    expect(model.badge).toBeUndefined();
    expect(model.query).toBe('');
  });

  it('keeps the badge when clearExitsMode is false', () => {
    const model = new PrefixInputModel(registry(), {
      prefixDisplay: 'badge',
      clearExitsMode: false,
    });
    model.setInput('#');
    model.setInput('bug');
    model.clear();
    expect(model.badge?.id).toBe('tags');
    expect(model.inputValue).toBe('');
    expect(model.query).toBe('#');
  });

  it('keeps the prefix text inline when clearExitsMode is false', () => {
    const model = new PrefixInputModel(registry(), { clearExitsMode: false });
    model.setInput('#bug');
    model.clear();
    expect(model.query).toBe('#');
    expect(model.activeMode?.id).toBe('tags');
    model.clearExitsMode = true;
    model.clear();
    expect(model.query).toBe('');
  });
});