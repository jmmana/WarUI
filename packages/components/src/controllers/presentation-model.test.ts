import { describe, expect, it, vi } from 'vitest';
import {
  OpenState,
  anchorAttributes,
  nextPaletteId,
  presentationAttributes,
  resolveAnchor,
  writeAttributes,
  type PaletteMode,
} from './presentation-model.js';

function makeState(
  options: {
    mode?: PaletteMode;
    controlled?: boolean | undefined;
    defaultOpen?: boolean;
  } = {},
) {
  const onChange = vi.fn();
  const state = new OpenState({
    mode: () => options.mode ?? 'modal',
    controlled: () => options.controlled,
    defaultOpen: options.defaultOpen,
    onChange,
  });
  return { state, onChange };
}

describe('OpenState', () => {
  it('starts closed and does not report the initial value', () => {
    const { state, onChange } = makeState();
    expect(state.isOpen).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('honours defaultOpen without emitting', () => {
    const { state, onChange } = makeState({ defaultOpen: true });
    expect(state.isOpen).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('emits exactly once per transition when uncontrolled', () => {
    const { state, onChange } = makeState();
    expect(state.request(true)).toBe(true);
    expect(state.request(true)).toBe(false);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenLastCalledWith(true);
    expect(state.isOpen).toBe(true);
    state.request(false);
    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith(false);
    expect(state.isOpen).toBe(false);
  });

  it('stays open when controlled and only reports the close request', () => {
    const { state, onChange } = makeState({ controlled: true });
    expect(state.request(false)).toBe(true);
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange).toHaveBeenCalledWith(false);
    expect(state.isOpen).toBe(true);
  });

  it('does not report a request that matches the controlled value', () => {
    const { state, onChange } = makeState({ controlled: false });
    expect(state.request(false)).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('is always open and ignores requests in inline mode', () => {
    const { state, onChange } = makeState({ mode: 'inline' });
    expect(state.isOpen).toBe(true);
    expect(state.request(false)).toBe(false);
    expect(state.request(true)).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
    expect(state.isOpen).toBe(true);
  });
});

describe('presentationAttributes', () => {
  it('marks modal mode as a modal dialog with an accessible name', () => {
    expect(presentationAttributes('modal', 'Command palette')).toEqual({
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': 'Command palette',
    });
  });

  it('omits the label when none is given', () => {
    expect(presentationAttributes('modal')).toEqual({
      role: 'dialog',
      'aria-modal': 'true',
    });
  });

  it('adds no dialog role in inline or popover mode', () => {
    expect(presentationAttributes('inline', 'x')).toEqual({});
    expect(presentationAttributes('popover', 'x')).toEqual({});
  });
});

describe('anchorAttributes', () => {
  it('describes an open input anchor as a combobox', () => {
    expect(
      anchorAttributes({
        combobox: true,
        open: true,
        controls: 'list',
        activeDescendant: 'opt-2',
      }),
    ).toEqual({
      role: 'combobox',
      'aria-haspopup': 'listbox',
      'aria-expanded': 'true',
      'aria-controls': 'list',
      'aria-activedescendant': 'opt-2',
    });
  });

  it('drops controls and active descendant when closed', () => {
    const attributes = anchorAttributes({
      combobox: true,
      open: false,
      controls: 'list',
      activeDescendant: 'opt-2',
    });
    expect(attributes['aria-expanded']).toBe('false');
    expect(attributes['aria-controls']).toBeUndefined();
    expect(attributes['aria-activedescendant']).toBeUndefined();
  });

  it('keeps a button anchor out of the combobox pattern', () => {
    const attributes = anchorAttributes({
      combobox: false,
      open: true,
      controls: 'panel',
      activeDescendant: 'opt-1',
    });
    expect(attributes.role).toBeUndefined();
    expect(attributes['aria-haspopup']).toBe('dialog');
    expect(attributes['aria-activedescendant']).toBeUndefined();
  });
});

describe('writeAttributes', () => {
  it('sets values, removes undefined ones and never strips role', () => {
    const store = new Map<string, string>([
      ['aria-controls', 'old'],
      ['role', 'button'],
    ]);
    const element = {
      setAttribute: (name: string, value: string) => store.set(name, value),
      removeAttribute: (name: string) => store.delete(name),
    };
    writeAttributes(element, {
      role: undefined,
      'aria-expanded': 'true',
      'aria-controls': undefined,
    });
    expect(store.get('aria-expanded')).toBe('true');
    expect(store.has('aria-controls')).toBe(false);
    expect(store.get('role')).toBe('button');
  });
});

describe('resolveAnchor', () => {
  const element = {} as unknown as HTMLElement;
  const root = {
    querySelector: (selector: string) =>
      selector === '#search' ? (element as unknown as Element) : null,
  };

  it('returns an element as given', () => {
    expect(resolveAnchor(element, root)).toBe(element);
  });

  it('resolves a selector', () => {
    expect(resolveAnchor('#search', root)).toBe(element);
    expect(resolveAnchor('#missing', root)).toBeUndefined();
  });

  it('resolves a callback and tolerates null', () => {
    expect(resolveAnchor(() => element, root)).toBe(element);
    expect(resolveAnchor(() => null, root)).toBeUndefined();
  });

  it('returns undefined without a spec', () => {
    expect(resolveAnchor(undefined, root)).toBeUndefined();
  });
});

describe('nextPaletteId', () => {
  it('returns unique ids for multiple instances', () => {
    const ids = new Set(Array.from({ length: 5 }, () => nextPaletteId()));
    expect(ids.size).toBe(5);
  });

  it('uses the given prefix', () => {
    expect(nextPaletteId('demo')).toMatch(/^demo-\d+$/);
  });
});