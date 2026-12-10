import { describe, expect, test } from 'vitest';
import { EventHub, summarizeValidity } from './api.js';

describe('EventHub', () => {
  test('on, once, off, wildcard and abort', () => {
    const hub = new EventHub();
    const seen: string[] = [];
    const h = (e: { type: string }) => seen.push(e.type);
    hub.on('a', h);
    hub.once('a', () => seen.push('once'));
    hub.on('*', () => seen.push('star'));
    const abort = new AbortController();
    hub.on('b', () => seen.push('abortable'), { signal: abort.signal });
    hub.dispatch('a', {}, 'user');
    hub.dispatch('a', {}, 'user');
    expect(seen).toEqual(['a', 'once', 'star', 'a', 'star']);
    hub.off('a', h);
    abort.abort();
    hub.dispatch('a', {}, 'api');
    hub.dispatch('b', {}, 'api');
    expect(seen.slice(5)).toEqual(['star', 'star']);
    expect(hub.order).toEqual(['a', 'a', 'a', 'b']);
  });
  test('depth grows inside handlers', () => {
    const hub = new EventHub();
    const depths: number[] = [];
    hub.on('a', () => hub.dispatch('b', {}, 'api'));
    hub.on('b', (e) => depths.push(e.depth));
    hub.dispatch('a', {}, 'user', 'why');
    expect(depths).toEqual([1]);
  });
  test('summarizeValidity', () => {
    expect(summarizeValidity({ valid: true }, '')).toEqual({
      valid: true,
      error: null,
      details: {},
    });
    expect(
      summarizeValidity({ valid: false, valueMissing: true }, 'Required'),
    ).toEqual({
      valid: false,
      error: 'Required',
      details: { valueMissing: true },
    });
  });
});
