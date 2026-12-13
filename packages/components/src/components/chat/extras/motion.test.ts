import { afterEach, describe, expect, test, vi } from 'vitest';
import { LitElement } from 'lit';
import {
  ChatMotionController,
  chatMotionForms,
  chatMotionStyles,
  readMotionScale,
  resolveMotionLevel,
  scaleDuration,
} from './motion.js';

class Probe extends LitElement {
  static override properties = { motion: { reflect: true } };
  declare motion: string;
  readonly ctl = new ChatMotionController(this);
  constructor() {
    super();
    this.motion = 'auto';
  }
}
customElements.define('war-motion-probe', Probe);

type Listener = () => void;
function fakeMedia(initial: boolean) {
  const listeners = new Set<Listener>();
  const state = { matches: initial };
  const list = {
    get matches() { return state.matches; },
    addEventListener: (_: string, l: Listener) => listeners.add(l),
    removeEventListener: (_: string, l: Listener) => listeners.delete(l),
  };
  vi.stubGlobal('matchMedia', () => list);
  return { set(v: boolean) { state.matches = v; listeners.forEach((l) => l()); }, listeners };
}
afterEach(() => {
  vi.unstubAllGlobals();
  document.body.replaceChildren();
});

describe('motion preference (CHAT-A02-F11)', () => {
  test('resolveMotionLevel: auto follows the query, others are forced', () => {
    expect(resolveMotionLevel('auto', true)).toBe('reduced');
    expect(resolveMotionLevel('auto', false)).toBe('full');
    expect(resolveMotionLevel('full', true)).toBe('full');
    expect(resolveMotionLevel('reduced', false)).toBe('reduced');
    expect(resolveMotionLevel('none', false)).toBe('none');
  });

  test('auto reacts to live changes of the media query', async () => {
    const media = fakeMedia(false);
    const el = document.createElement('war-motion-probe') as Probe;
    const seen: string[] = [];
    el.addEventListener('war-chat-motion-change', (e) => seen.push((e as CustomEvent<{ level: string }>).detail.level));
    document.body.append(el);
    await el.updateComplete;
    expect(el.getAttribute('data-motion')).toBe('full');
    media.set(true);
    expect(el.getAttribute('data-motion')).toBe('reduced');
    el.motion = 'none';
    await el.updateComplete;
    expect(el.getAttribute('data-motion')).toBe('none');
    expect(seen).toEqual(['full', 'reduced', 'none']);
    el.remove();
    expect(media.listeners.size).toBe(0);
  });

  test('a forced full is respected while the OS says reduce', async () => {
    fakeMedia(true);
    const el = document.createElement('war-motion-probe') as Probe;
    el.motion = 'full';
    document.body.append(el);
    await el.updateComplete;
    expect(el.getAttribute('data-motion')).toBe('full');
  });

  test('none switches off animation and transition on every part; reduced caps at 100 ms', () => {
    const css = chatMotionStyles.cssText;
    expect(css).toMatch(/data-motion='none'\]\) \*[^}]*animation: none !important/s);
    expect(css).toMatch(/transition: none !important/);
    expect(css).toMatch(/data-motion='reduced'[^}]*animation-duration: calc\(100ms/s);
  });

  test('scale multiplies durations; none is zero; reduced is capped', () => {
    expect(scaleDuration(200, 'full', 2)).toBe(400);
    expect(scaleDuration(200, 'none', 2)).toBe(0);
    expect(scaleDuration(400, 'reduced', 1)).toBe(100);
    expect(scaleDuration(200, 'full', Number.NaN)).toBe(200);
  });

  test('every effect documents its reduced form', () => {
    for (const form of Object.values(chatMotionForms)) expect(form.reduced).toBeTruthy();
    expect(chatMotionForms.typewriter.reduced).toBe('chunk');
  });

  test('--war-chat-motion-scale is read from the element', () => {
    const el = document.createElement('div');
    document.body.append(el);
    expect(readMotionScale(el)).toBe(1);
    vi.spyOn(globalThis, 'getComputedStyle').mockReturnValue({ getPropertyValue: () => ' 0.5 ' } as unknown as CSSStyleDeclaration);
    expect(readMotionScale(el)).toBe(0.5);
  });
});
