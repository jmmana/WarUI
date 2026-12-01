import { describe, expect, it, vi } from 'vitest';
import { PrefixModeRegistry } from './prefix-modes.js';

const symbols = { id: 'symbols', prefix: '@', label: 'Symbols' };
const tags = { id: 'tags', prefix: '#', label: 'Tags' };

describe('PrefixModeRegistry', () => {
  it('throws a descriptive error for a duplicate prefix', () => {
    const registry = new PrefixModeRegistry({ modes: [symbols] });
    expect(() => registry.register({ id: 'other', prefix: '@' })).toThrow(
      /prefix "@" is already registered by mode "symbols"/,
    );
    expect(registry.modes).toHaveLength(1);
  });

  it('throws for a duplicate id and for the help prefix', () => {
    const registry = new PrefixModeRegistry({ modes: [symbols] });
    expect(() => registry.register({ id: 'symbols', prefix: '$' })).toThrow(
      /already registered/,
    );
    expect(() => registry.register({ id: 'help', prefix: '?' })).toThrow(
      /reserved as the help prefix/,
    );
  });

  it('matches multi-character prefixes longest-first', () => {
    const registry = new PrefixModeRegistry({
      modes: [symbols, { id: 'deep', prefix: '@@' }],
    });
    expect(registry.resolve('@@x').mode?.id).toBe('deep');
    expect(registry.resolve('@@x').term).toBe('x');
    expect(registry.resolve('@x').mode?.id).toBe('symbols');
    const reversed = new PrefixModeRegistry({
      modes: [{ id: 'deep', prefix: '@@' }, symbols],
    });
    expect(reversed.resolve('@@x').mode?.id).toBe('deep');
  });

  it('applies placeholder and empty text only to the active mode', () => {
    const registry = new PrefixModeRegistry({
      placeholder: 'Search',
      emptyText: 'Nothing',
      modes: [{ ...symbols, placeholder: 'Symbols', emptyText: 'No symbols' }],
    });
    const mode = registry.resolve('@a').mode;
    expect(registry.placeholderFor(mode)).toBe('Symbols');
    expect(registry.emptyTextFor(mode)).toBe('No symbols');
    expect(registry.placeholderFor(registry.resolve('a').mode)).toBe('Search');
    expect(registry.emptyTextFor(undefined)).toBe('Nothing');
  });

  it('resolves a colliding prefix such as #include to the tag mode', () => {
    const registry = new PrefixModeRegistry({ modes: [tags] });
    expect(registry.resolve('#include').mode?.id).toBe('tags');
    expect(registry.resolve('include').mode).toBeUndefined();
  });

  it('lists the prefixes for the help prefix only', () => {
    const registry = new PrefixModeRegistry({
      modes: [{ ...symbols, description: 'Jump to a symbol' }],
    });
    expect(registry.resolve('?').help).toBe(true);
    expect(registry.resolve('?x').help).toBe(false);
    expect(registry.helpEntries()).toEqual([
      {
        id: 'symbols',
        prefix: '@',
        label: 'Symbols',
        description: 'Jump to a symbol',
      },
    ]);
    registry.helpPrefix = false;
    expect(registry.resolve('?').help).toBe(false);
  });

  it('notifies subscribers when a mode is removed', () => {
    const registry = new PrefixModeRegistry({ modes: [symbols] });
    const listener = vi.fn();
    const stop = registry.subscribe(listener);
    expect(registry.unregister('symbols')).toBe(true);
    expect(listener).toHaveBeenCalledTimes(1);
    expect(registry.get('symbols')).toBeUndefined();
    expect(registry.unregister('symbols')).toBe(false);
    stop();
    registry.register(tags);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('evaluates structured modes and skips min-length for them', () => {
    const registry = new PrefixModeRegistry({
      modes: [
        {
          id: 'num',
          prefix: ':',
          parse: (term) => Number(term),
          validate: (parsed) =>
            Number.isNaN(parsed as number) ? 'Not a number' : undefined,
        },
        symbols,
      ],
    });
    const num = registry.get('num');
    if (!num) throw new Error('missing mode');
    expect(registry.evaluate(num, '5')).toEqual({
      parsed: 5,
      error: undefined,
    });
    expect(registry.evaluate(num, 'x').error).toBe('Not a number');
    expect(registry.skipsMinLength(num)).toBe(true);
    expect(registry.skipsMinLength(registry.get('symbols'))).toBe(false);
  });
});