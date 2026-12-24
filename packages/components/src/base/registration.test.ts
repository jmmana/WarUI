import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineWarElement } from './registration.js';

describe('defineWarElement', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('refuses a second class for a tag in a page', () => {
    defineWarElement('twice-page', class extends HTMLElement {});
    expect(() =>
      defineWarElement('twice-page', class extends HTMLElement {}),
    ).toThrow('war-twice-page is already registered');
  });

  it('keeps the first class when a server loads the module again', () => {
    const First = class extends HTMLElement {};
    defineWarElement('twice-server', First);
    const second = class extends HTMLElement {};
    const registry = globalThis.customElements;
    vi.stubGlobal('window', undefined);
    expect(defineWarElement('twice-server', second)).toBe('war-twice-server');
    expect(registry.get('war-twice-server')).toBe(First);
  });
});
