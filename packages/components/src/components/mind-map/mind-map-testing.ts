/** Helpers of the `war-mind-map` tests. */
import { afterAll, afterEach, beforeAll } from 'vitest';
import './full.js';
import type { WarMindMap } from './war-mind-map.js';

const sizes = [
  'offsetWidth',
  'offsetHeight',
  'clientWidth',
  'clientHeight',
] as const;

/** jsdom has no layout engine: every topic is 100 by 30 in a 600 by 400 view. */
export function setTestLayout(): void {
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
}

/** The map the tests use. */
export const createSample = () => ({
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

/** Puts a map with the sample in `parent`. */
export async function createMap(
  properties: Partial<WarMindMap> = {},
  parent: Node = document.body,
) {
  const map = document.createElement('war-mind-map');
  Object.assign(map, { value: createSample(), ...properties });
  parent.appendChild(map);
  await map.updateComplete;
  return map;
}

/** The tree item of a topic. */
export const getItem = (map: WarMindMap, id: string) =>
  map.shadowRoot!.querySelector<HTMLElement>(
    `[role="treeitem"][data-id="${id}"]`,
  )!;

/** Presses a key on a topic and waits for the redraw. */
export async function emitKey(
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
  getItem(map, id).dispatchEvent(event);
  await map.updateComplete;
  await map.updateComplete;
  return event;
}

/** The ids of the main branches. */
export const getChildIds = (map: WarMindMap) =>
  map.value.children!.map((topic) => topic.id);
