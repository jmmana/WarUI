// @vitest-environment jsdom
import { describe, expect, test, vi } from 'vitest';
import {
  getChildIds,
  createMap,
  getItem,
  emitKey,
  createSample,
  setTestLayout,
} from './mind-map-testing.js';
import type { WarMindMap } from './war-mind-map.js';

setTestLayout();

describe('war-mind-map', () => {
  test('is an accessible tree with one Tab stop', async () => {
    const map = await createMap();
    expect(map.shadowRoot!.querySelectorAll('[role="tree"]')).toHaveLength(1);
    expect(getItem(map, 'a').getAttribute('aria-level')).toBe('2');
    expect(getItem(map, 'a').getAttribute('aria-expanded')).toBe('true');
    expect(getItem(map, 'b').getAttribute('aria-posinset')).toBe('2');
    expect(
      map.shadowRoot!.querySelectorAll('[role="treeitem"][tabindex="0"]'),
    ).toHaveLength(1);
    const label = getItem(map, 'a').getAttribute('aria-labelledby')!;
    expect(map.shadowRoot!.getElementById(label)!.textContent.trim()).toBe(
      'Alpha',
    );
  });

  test('takes values set before the element is defined, inside a shadow root', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const map = await createMap({}, host.attachShadow({ mode: 'open' }));
    expect(getItem(map, 'a1')).toBeTruthy();
  });

  test('links only web and mail addresses, without an opener', async () => {
    const map = await createMap();
    const links = map.shadowRoot!.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0]!.rel).toBe('noopener noreferrer');
  });

  test('moves with the arrows and folds with Space', async () => {
    const map = await createMap({ layout: 'right' });
    await emitKey(map, 'r', 'ArrowRight');
    expect(map.selectedIds).toEqual(['a']);
    await emitKey(map, 'a', 'ArrowDown');
    expect(map.selectedIds).toEqual(['b']);
    await emitKey(map, 'a', ' ');
    expect(getItem(map, 'a').getAttribute('aria-expanded')).toBe('false');
    expect(getItem(map, 'a1')).toBeNull();
    await emitKey(map, 'a', 'ArrowRight');
    expect(getItem(map, 'a1')).toBeTruthy();
    await emitKey(map, 'a', 'ArrowLeft');
    expect(map.selectedIds).toEqual(['r']);
    await emitKey(map, 'r', 'g');
    expect(map.selectedIds).toEqual(['c']);
  });

  test('adds, renames, moves, deletes and undoes from the keyboard', async () => {
    const map = await createMap();
    const changes = vi.fn();
    map.addEventListener('war-value-change', changes);
    expect((await emitKey(map, 'b', 'Enter')).defaultPrevented).toBe(true);
    const input = map.shadowRoot!.querySelector('input')!;
    input.value = 'Fresh';
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await map.updateComplete;
    expect(map.value.children![2]!.text).toBe('Fresh');
    const added = map.value.children![2]!.id;
    await emitKey(map, added, 'ArrowUp', { altKey: true });
    expect(getChildIds(map)[1]).toBe(added);
    await emitKey(map, added, 'Delete');
    expect(getChildIds(map)).toEqual(['a', 'b', 'c']);
    await emitKey(map, 'c', 'z', { ctrlKey: true });
    await emitKey(map, 'c', 'z', { ctrlKey: true });
    await emitKey(map, 'c', 'z', { ctrlKey: true });
    expect(getChildIds(map)).toEqual(['a', 'b', 'c']);
    expect(changes).toHaveBeenCalled();
  });

  test('a new topic and its first name are one undo step', async () => {
    const map = await createMap();
    await emitKey(map, 'a', 'ArrowDown');
    await emitKey(map, 'a', 'Tab');
    const input = map.shadowRoot!.querySelector('input')!;
    input.value = 'Named';
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await map.updateComplete;
    await map.undo();
    expect(map.value.children![0]!.children).toHaveLength(1);
    await map.redo();
    expect(map.value.children![0]!.children![1]!.text).toBe('Named');
  });

  test('a canceled change does nothing', async () => {
    const map = await createMap();
    map.addEventListener('war-change', (event) => event.preventDefault());
    await map.removeTopic('a');
    expect(getChildIds(map)).toEqual(['a', 'b', 'c']);
  });

  test('a value set by the application clears the history', async () => {
    const map = await createMap();
    await map.removeTopic('a');
    map.value = createSample();
    await map.updateComplete;
    await map.undo();
    expect(getChildIds(map)).toEqual(['a', 'b', 'c']);
  });

  test('keeps the history when the same map comes back as another object', async () => {
    const map = await createMap();
    map.addEventListener('war-value-change', (event) => {
      map.value = structuredClone(
        (event as CustomEvent<WarMindMap['value']>).detail,
      );
    });
    await map.removeTopic('a');
    await map.undo();
    expect(getChildIds(map)).toEqual(['a', 'b', 'c']);
  });

  test('read-only moves and folds but never edits', async () => {
    const map = await createMap({ readOnly: true });
    expect((await emitKey(map, 'a', 'Tab')).defaultPrevented).toBe(false);
    await emitKey(map, 'a', 'Delete');
    expect(getChildIds(map)).toEqual(['a', 'b', 'c']);
    expect(map.shadowRoot!.querySelector('[aria-label="Delete"]')).toBeNull();
    await emitKey(map, 'a', ' ');
    expect(map.value.children![0]!.collapsed).toBe(true);
  });

  test('disabled is inert', async () => {
    const map = await createMap({ disabled: true });
    expect(map.shadowRoot!.querySelectorAll('[tabindex="0"]')).toHaveLength(0);
    await emitKey(map, 'a', ' ');
    expect(map.value.children![0]!.collapsed).toBeUndefined();
  });

  test('round-trips JSON and outline', async () => {
    const map = await createMap();
    const json = await map.exportJson();
    const outline = await map.exportOutline('text');
    expect(await map.importJson('{nope')).toBe(false);
    expect(await map.importOutline('X\n  Y')).toBe(true);
    expect(map.value.children![0]!.text).toBe('Y');
    await map.undo();
    expect(await map.exportOutline('text')).toBe(outline);
    expect(await map.importJson(json)).toBe(true);
    expect(getChildIds(map)).toEqual(['a', 'b', 'c']);
  });

  test('speaks Spanish', async () => {
    await import('../../locales/es.js');
    const map = document.createElement('war-mind-map');
    map.lang = 'es';
    document.body.appendChild(map);
    await map.updateComplete;
    expect(
      map
        .shadowRoot!.querySelector('[role="tree"]')!
        .getAttribute('aria-label'),
    ).toBe('Mapa mental');
    expect(map.shadowRoot!.querySelector('.text')!.textContent).toBe(
      'Tema central',
    );
  });
});
