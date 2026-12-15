import { describe, expect, it } from 'vitest';
import {
  readJson,
  readStored,
  storageKey,
  writeStored,
} from './persistence.js';
import { apply, testIdFor } from './test-hooks.js';

const memory = () => {
  const data = new Map<string, string>();
  return {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  };
};

describe('shared features', () => {
  it('persists values and survives blocked storage', () => {
    const s = memory();
    expect(storageKey('war-x', 'k', 'ws')).toBe('war-x:k:ws');
    expect(storageKey('war-x', 'k')).toBe('war-x:k');
    expect(writeStored(s, 'a', '{"p":1}')).toBe(true);
    expect(readJson<{ p: number }>(s, 'a')).toEqual({ p: 1 });
    writeStored(s, 'a', null);
    expect(readStored(s, 'a')).toBeNull();
    s.setItem('bad', '{');
    expect(readJson(s, 'bad')).toBeNull();
    const blocked = {
      getItem: () => {
        throw new Error('x');
      },
      setItem: () => {
        throw new Error('x');
      },
      removeItem: () => {
        throw new Error('x');
      },
    };
    expect(readStored(blocked, 'a')).toBeNull();
    expect(writeStored(blocked, 'a', '1')).toBe(false);
    expect(writeStored(undefined, 'a', '1')).toBe(false);
  });

  it('sets test hooks', () => {
    const host = document.createElement('div');
    host.attachShadow({ mode: 'open' }).innerHTML = '<i part="a b"></i>';
    apply({
      testMode: true,
      testId: 't',
      style: host.style,
      renderRoot: host.shadowRoot!,
    });
    expect(host.style.getPropertyValue('--war-motion-scale')).toBe('0');
    expect(
      host.shadowRoot!.querySelector('i')!.getAttribute('data-testid'),
    ).toBe('t-b');
    expect(testIdFor('t', 'x')).toBe('t-x');
    expect(testIdFor(null, 'x')).toBeUndefined();
  });

});
