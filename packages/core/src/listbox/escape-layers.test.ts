import { describe, expect, it, vi } from 'vitest';
import {
  PaletteEscape,
  type PaletteEscapeConfig,
  type PaletteEscapeState,
} from './index.js';

function harness(
  init: Partial<PaletteEscapeState> = {},
  extra: Partial<PaletteEscapeConfig> = {},
) {
  const state: PaletteEscapeState = {
    composing: false,
    subFocus: false,
    mode: false,
    query: '',
    tokens: 0,
    ...init,
  };
  const log: string[] = [];
  const escape = new PaletteEscape({
    state: () => state,
    onDismissSubFocus: () => {
      state.subFocus = false;
      log.push('sub-focus');
    },
    onExitMode: () => {
      state.mode = false;
      log.push('mode');
    },
    onClearQuery: () => {
      state.query = '';
      log.push('query');
    },
    onRemoveTokens: () => {
      state.tokens = 0;
      log.push('tokens');
    },
    onClose: () => {
      log.push('close');
    },
    ...extra,
  });
  return { escape, state, log };
}

function keyEvent(init: {
  key?: string;
  isComposing?: boolean;
  keyCode?: number;
}) {
  return {
    key: 'Escape',
    preventDefault: vi.fn(),
    stopPropagation: vi.fn(),
    ...init,
  };
}

describe('PaletteEscape layered mode', () => {
  it('peels one layer per press in the documented order', () => {
    const { escape, log } = harness({
      subFocus: true,
      mode: true,
      query: 'theme',
      tokens: 1,
    });
    for (let i = 0; i < 5; i++) escape.handle();
    expect(log).toEqual(['sub-focus', 'mode', 'query', 'tokens', 'close']);
  });

  it('clears the query first, then closes on the empty query', () => {
    const { escape, log } = harness({ query: 'theme' });
    expect(escape.handle()).toMatchObject({ handled: true, layer: 'query' });
    expect(escape.handle()).toMatchObject({ handled: true, layer: 'close' });
    expect(log).toEqual(['query', 'close']);
  });

  it('removes tokens with the query when clearRemovesTokens is set', () => {
    const { escape, log } = harness(
      { query: 'theme', tokens: 1 },
      { clearRemovesTokens: true },
    );
    escape.handle();
    expect(log).toEqual(['query', 'tokens']);
    escape.handle();
    expect(log).toEqual(['query', 'tokens', 'close']);
  });

  it('keeps tokens for a later press when clearRemovesTokens is off', () => {
    const { escape, log } = harness({ query: 'theme', tokens: 1 });
    escape.handle();
    expect(log).toEqual(['query']);
    escape.handle();
    expect(log).toEqual(['query', 'tokens']);
  });

  it('reports the next layer', () => {
    const { escape } = harness({ query: 'a' });
    expect(escape.nextLayer()).toBe('query');
  });
});

describe('PaletteEscape close mode', () => {
  it('closes on the first press whatever the state', () => {
    const { escape, log } = harness(
      { subFocus: true, query: 'theme', tokens: 1 },
      { escapeBehavior: 'close' },
    );
    expect(escape.handle()).toMatchObject({ handled: true, layer: 'close' });
    expect(log).toEqual(['close']);
  });
});

describe('PaletteEscape onEscape', () => {
  it('receives the layer that is handled', () => {
    const seen: string[] = [];
    const { escape } = harness(
      { query: 'theme', tokens: 1 },
      { onEscape: (p) => seen.push(p.layer) },
    );
    escape.handle();
    escape.handle();
    escape.handle();
    expect(seen).toEqual(['query', 'tokens', 'close']);
  });

  it('skips the default action after preventDefault but still handles the key', () => {
    const { escape, log } = harness(
      { query: 'theme' },
      { onEscape: (p) => p.preventDefault() },
    );
    expect(escape.handle()).toEqual({
      handled: true,
      layer: 'query',
      prevented: true,
      rejected: false,
    });
    expect(log).toEqual([]);
  });
});

describe('PaletteEscape composition', () => {
  it('never handles Escape while composing', () => {
    const { escape, log } = harness({ composing: true, query: 'x' });
    expect(escape.handle().handled).toBe(false);
    expect(escape.nextLayer()).toBeUndefined();
    expect(log).toEqual([]);
  });

  it('ignores composing and keyCode 229 key events', () => {
    const { escape, log } = harness({ query: 'x' });
    const composing = keyEvent({ isComposing: true });
    const legacy = keyEvent({ keyCode: 229 });
    expect(escape.handleKeyDown(composing).handled).toBe(false);
    expect(escape.handleKeyDown(legacy).handled).toBe(false);
    expect(composing.preventDefault).not.toHaveBeenCalled();
    expect(legacy.stopPropagation).not.toHaveBeenCalled();
    expect(log).toEqual([]);
  });
});

describe('PaletteEscape rejected clear', () => {
  it('moves on to close on the next press instead of looping', () => {
    const { escape, log } = harness(
      { query: 'theme' },
      { onClearQuery: () => false },
    );
    expect(escape.handle()).toMatchObject({
      handled: true,
      layer: 'query',
      rejected: true,
    });
    expect(escape.handle()).toMatchObject({ layer: 'close' });
    expect(escape.handle()).toMatchObject({ layer: 'close' });
    expect(log).toEqual(['close', 'close']);
  });

  it('tries the clear again once the query changes', () => {
    const { escape, state } = harness(
      { query: 'theme' },
      { onClearQuery: () => false },
    );
    escape.handle();
    state.query = 'other';
    expect(escape.handle()).toMatchObject({ layer: 'query', rejected: true });
  });
});

describe('PaletteEscape inside a nested dialog', () => {
  it('stops a handled Escape from reaching the outer dialog', () => {
    const { escape } = harness({ query: 'x' });
    const event = keyEvent({});
    escape.handleKeyDown(event);
    expect(event.preventDefault).toHaveBeenCalled();
    expect(event.stopPropagation).toHaveBeenCalled();
  });

  it('leaves other keys alone', () => {
    const { escape } = harness({ query: 'x' });
    const event = keyEvent({ key: 'a' });
    expect(escape.handleKeyDown(event).handled).toBe(false);
    expect(event.stopPropagation).not.toHaveBeenCalled();
  });
});
