// @vitest-environment jsdom
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  test,
  vi,
} from 'vitest';
import './full.js';
import type { WarMindMap } from './war-mind-map.js';

const sizes = [
  'offsetWidth',
  'offsetHeight',
  'clientWidth',
  'clientHeight',
] as const;

// jsdom has no layout engine: every topic is 100 by 30 in a 600 by 400 view.
beforeAll(() => {
  const values = [100, 30, 600, 400];
  sizes.forEach((key, i) =>
    Object.defineProperty(HTMLElement.prototype, key, {
      configurable: true,
      get: () => values[i],
    }),
  );
});
afterAll(() => {
  for (const key of sizes)
    delete (HTMLElement.prototype as unknown as Record<string, unknown>)[key];
});
afterEach(() => document.body.replaceChildren());

const sample = () => ({
  id: 'r',
  text: 'Root',
  children: [
    {
      id: 'a',
      text: 'Alpha',
      note: 'A note',
      children: [{ id: 'a1', text: 'One' }],
    },
    { id: 'b', text: 'Beta', link: 'javascript:alert(1)' },
    { id: 'c', text: 'Gamma', link: 'https://example.com' },
  ],
});

async function create(
  properties: Partial<WarMindMap> = {},
  parent: Node = document.body,
) {
  const map = document.createElement('war-mind-map');
  Object.assign(map, { value: sample(), ...properties });
  parent.appendChild(map);
  await map.updateComplete;
  return map;
}

const item = (map: WarMindMap, id: string) =>
  map.shadowRoot!.querySelector<HTMLElement>(
    `[role="treeitem"][data-id="${id}"]`,
  )!;

async function press(
  map: WarMindMap,
  id: string,
  key: string,
  init: KeyboardEventInit = {},
) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    composed: true,
    ...init,
  });
  item(map, id).dispatchEvent(event);
  await map.updateComplete;
  await map.updateComplete;
  return event;
}

const childIds = (map: WarMindMap) =>
  map.value.children!.map((topic) => topic.id);

describe('war-mind-map', () => {
  test('is an accessible tree with one Tab stop', async () => {
    const map = await create();
    expect(map.shadowRoot!.querySelectorAll('[role="tree"]')).toHaveLength(1);
    expect(item(map, 'a').getAttribute('aria-level')).toBe('2');
    expect(item(map, 'a').getAttribute('aria-expanded')).toBe('true');
    expect(item(map, 'b').getAttribute('aria-posinset')).toBe('2');
    expect(
      map.shadowRoot!.querySelectorAll('[role="treeitem"][tabindex="0"]'),
    ).toHaveLength(1);
    const label = item(map, 'a').getAttribute('aria-labelledby')!;
    expect(map.shadowRoot!.getElementById(label)!.textContent.trim()).toBe(
      'Alpha',
    );
  });

  test('takes values set before the element is defined, inside a shadow root', async () => {
    const host = document.body.appendChild(document.createElement('div'));
    const map = await create({}, host.attachShadow({ mode: 'open' }));
    expect(item(map, 'a1')).toBeTruthy();
  });

  test('links only web and mail addresses, without an opener', async () => {
    const map = await create();
    const links = map.shadowRoot!.querySelectorAll('a');
    expect(links).toHaveLength(1);
    expect(links[0]!.rel).toBe('noopener noreferrer');
  });

  test('moves with the arrows and folds with Space', async () => {
    const map = await create({ layout: 'right' });
    await press(map, 'r', 'ArrowRight');
    expect(map.selectedIds).toEqual(['a']);
    await press(map, 'a', 'ArrowDown');
    expect(map.selectedIds).toEqual(['b']);
    await press(map, 'a', ' ');
    expect(item(map, 'a').getAttribute('aria-expanded')).toBe('false');
    expect(item(map, 'a1')).toBeNull();
    await press(map, 'a', 'ArrowRight');
    expect(item(map, 'a1')).toBeTruthy();
    await press(map, 'a', 'ArrowLeft');
    expect(map.selectedIds).toEqual(['r']);
    await press(map, 'r', 'g');
    expect(map.selectedIds).toEqual(['c']);
  });

  test('adds, renames, moves, deletes and undoes from the keyboard', async () => {
    const map = await create();
    const changes = vi.fn();
    map.addEventListener('war-value-change', changes);
    expect((await press(map, 'b', 'Enter')).defaultPrevented).toBe(true);
    const input = map.shadowRoot!.querySelector('input')!;
    input.value = 'Fresh';
    input.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    await map.updateComplete;
    expect(map.value.children![2]!.text).toBe('Fresh');
    const added = map.value.children![2]!.id;
    await press(map, added, 'ArrowUp', { altKey: true });
    expect(childIds(map)[1]).toBe(added);
    await press(map, added, 'Delete');
    expect(childIds(map)).toEqual(['a', 'b', 'c']);
    await press(map, 'c', 'z', { ctrlKey: true });
    await press(map, 'c', 'z', { ctrlKey: true });
    await press(map, 'c', 'z', { ctrlKey: true });
    expect(childIds(map)).toEqual(['a', 'b', 'c']);
    expect(changes).toHaveBeenCalled();
  });

  test('a new topic and its first name are one undo step', async () => {
    const map = await create();
    await press(map, 'a', 'Tab');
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

  test('lets Tab leave after Escape, and always with Shift', async () => {
    const map = await create();
    expect(
      (await press(map, 'a', 'Tab', { shiftKey: true })).defaultPrevented,
    ).toBe(false);
    await press(map, 'a', 'Escape');
    expect((await press(map, 'a', 'Tab')).defaultPrevented).toBe(false);
    expect(map.value.children![0]!.children).toHaveLength(1);
  });

  test('a canceled change does nothing', async () => {
    const map = await create();
    map.addEventListener('war-change', (event) => event.preventDefault());
    await map.removeTopic('a');
    expect(childIds(map)).toEqual(['a', 'b', 'c']);
  });

  test('a value set by the application clears the history', async () => {
    const map = await create();
    await map.removeTopic('a');
    map.value = sample();
    await map.updateComplete;
    await map.undo();
    expect(childIds(map)).toEqual(['a', 'b', 'c']);
  });

  test('keeps the history when the same map comes back as another object', async () => {
    const map = await create();
    map.addEventListener('war-value-change', (event) => {
      map.value = structuredClone((event as CustomEvent<WarMindMap['value']>).detail);
    });
    await map.removeTopic('a');
    await map.undo();
    expect(childIds(map)).toEqual(['a', 'b', 'c']);
  });

  test('read-only moves and folds but never edits', async () => {
    const map = await create({ readOnly: true });
    expect((await press(map, 'a', 'Tab')).defaultPrevented).toBe(false);
    await press(map, 'a', 'Delete');
    expect(childIds(map)).toEqual(['a', 'b', 'c']);
    expect(map.shadowRoot!.querySelector('[aria-label="Delete"]')).toBeNull();
    await press(map, 'a', ' ');
    expect(map.value.children![0]!.collapsed).toBe(true);
  });

  test('disabled is inert', async () => {
    const map = await create({ disabled: true });
    expect(map.shadowRoot!.querySelectorAll('[tabindex="0"]')).toHaveLength(0);
    await press(map, 'a', ' ');
    expect(map.value.children![0]!.collapsed).toBeUndefined();
  });

  test('round-trips JSON and outline', async () => {
    const map = await create();
    const json = await map.exportJson();
    const outline = await map.exportOutline('text');
    expect(await map.importJson('{nope')).toBe(false);
    expect(await map.importOutline('X\n  Y')).toBe(true);
    expect(map.value.children![0]!.text).toBe('Y');
    await map.undo();
    expect(await map.exportOutline('text')).toBe(outline);
    expect(await map.importJson(json)).toBe(true);
    expect(childIds(map)).toEqual(['a', 'b', 'c']);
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
