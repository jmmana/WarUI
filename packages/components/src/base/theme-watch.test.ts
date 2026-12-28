import { afterEach, describe, expect, it, vi } from 'vitest';
import { setThemeWatch } from './theme-watch.js';

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

afterEach(() => document.body.replaceChildren());

describe('setThemeWatch', () => {
  it('calls back for a new value around the element, across shadow roots', async () => {
    const section = document.createElement('section');
    const outer = document.createElement('div');
    const inner = document.createElement('div');
    const element = document.createElement('span');
    outer.attachShadow({ mode: 'open' }).append(inner);
    inner.append(element);
    section.append(outer);
    document.body.append(section);
    const callback = vi.fn();
    const stop = setThemeWatch(element, callback);
    for (const target of [section, inner, element]) {
      target.setAttribute('data-war-theme', 'dark');
      await settle();
    }
    expect(callback).toHaveBeenCalledTimes(3);
    element.setAttribute('data-war-theme', 'dark');
    await settle();
    expect(callback).toHaveBeenCalledTimes(3);
    stop();
    section.setAttribute('data-theme', 'light');
    await settle();
    expect(callback).toHaveBeenCalledTimes(3);
  });
});
