// The harness under the test runner of Node, against the built package and happy-dom.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Window } from 'happy-dom';

const window = new Window();
const NAMES = [
  'document',
  'Document',
  'customElements',
  'navigator',
  'location',
  'history',
  'localStorage',
  'Node',
  'Element',
  'HTMLElement',
  'HTMLInputElement',
  'HTMLTemplateElement',
  'DocumentFragment',
  'ShadowRoot',
  'CSSStyleSheet',
  'Event',
  'CustomEvent',
  'KeyboardEvent',
  'MouseEvent',
  'PointerEvent',
  'FocusEvent',
  'MutationObserver',
  'ResizeObserver',
  'IntersectionObserver',
];
for (const name of NAMES)
  Object.defineProperty(globalThis, name, {
    configurable: true,
    writable: true,
    value: window[name],
  });
for (const name of [
  'requestAnimationFrame',
  'cancelAnimationFrame',
  'getComputedStyle',
  'matchMedia',
])
  Object.defineProperty(globalThis, name, {
    configurable: true,
    writable: true,
    value: window[name].bind(window),
  });
Object.defineProperty(globalThis, 'window', {
  configurable: true,
  writable: true,
  value: globalThis,
});

await import('@warlockcode/warui/components/data-view/war-data-view');
const { createDataViewHarness } = await import('@warlockcode/warui/testing');

test('sorts and reads a list', async () => {
  const element = document.createElement('war-data-view');
  Object.assign(element, {
    keyField: 'id',
    fieldMap: { title: 'name' },
    data: [
      { id: 1, name: 'Pear', price: 3 },
      { id: 2, name: 'Fig', price: 1 },
    ],
  });
  document.body.append(element);
  const grid = await createDataViewHarness(element);
  await grid.sortBy('price', 'asc');
  assert.deepEqual((await grid.getState()).rows, ['wdv-row-2', 'wdv-row-1']);
  assert.match((await grid.getCell(1)).textContent, /Pear/);
});
