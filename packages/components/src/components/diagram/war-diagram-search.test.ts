import { afterEach, expect, test, vi } from 'vitest';
import { createDiagramModel } from '@warlockcode/warui-core/diagram/model';
import { WarDiagram } from './war-diagram.js';

async function mount(search = true): Promise<WarDiagram> {
  const el = new WarDiagram();
  el.searchEnabled = search;
  const model = createDiagramModel();
  const labels = ['Invoice', 'Customer', 'Invoice line', 'Order', 'Product'];
  labels.forEach((label, i) =>
    model.addNode({ id: `n${i}`, type: 'rectangle', x: (i % 3) * 200, y: Math.floor(i / 3) * 120 + 2000 * (i === 4 ? 1 : 0), width: 120, height: 60, data: { label } }),
  );
  el.model = model;
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const root = (e: WarDiagram) => e.shadowRoot!;
afterEach(() => document.body.replaceChildren());

test('DIAG-A17-F13 Ctrl+F opens the find bar only when search is enabled', async () => {
  const off = await mount(false);
  const ev = new KeyboardEvent('keydown', { key: 'f', ctrlKey: true, bubbles: true, cancelable: true });
  root(off).querySelector('svg')!.dispatchEvent(ev);
  await off.updateComplete;
  expect(ev.defaultPrevented).toBe(false);
  expect(root(off).querySelector('.find-bar')).toBeNull();

  const on = await mount();
  const ev2 = new KeyboardEvent('keydown', { key: 'f', ctrlKey: true, bubbles: true, cancelable: true });
  root(on).querySelector('svg')!.dispatchEvent(ev2);
  await on.updateComplete;
  expect(ev2.defaultPrevented).toBe(true);
  const bar = root(on).querySelector('.find-bar')!;
  expect(bar.getAttribute('role')).toBe('search');
  expect(bar.querySelector('label')?.textContent).toContain('Find');
  expect(bar.querySelector('.find-count')?.getAttribute('aria-live')).toBe('polite');
});

test('DIAG-A17-F13 find returns reading-order ids, fires searchResults, honours options', async () => {
  const el = await mount();
  const seen: unknown[] = [];
  el.addEventListener('war-search-results', (e) => seen.push((e as CustomEvent).detail));
  expect(el.find('invoice')).toEqual(['n0', 'n2']);
  expect(seen[0]).toEqual({ query: 'invoice', ids: ['n0', 'n2'], total: 2 });
  el.searchCaseSensitive = true;
  expect(el.find('invoice')).toEqual([]);
  el.searchCaseSensitive = false;
  el.searchWholeWord = true;
  expect(el.find('line')).toEqual(['n2']);
  expect(el.find('')).toEqual([]);
});

test('DIAG-A17-F13 Escape closes the bar and restores focus', async () => {
  const el = await mount();
  const surface = root(el).querySelector<SVGElement>('svg')!;
  surface.focus();
  el.openFind();
  await el.updateComplete;
  const input = root(el).querySelector<HTMLInputElement>('.find-input')!;
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await el.updateComplete;
  await el.updateComplete;
  expect(root(el).querySelector('.find-bar')).toBeNull();
  expect(root(el).activeElement).toBe(surface);
});

test('DIAG-A17-F13 typing is debounced by 150ms', async () => {
  vi.useFakeTimers();
  try {
    const el = await mount();
    el.openFind();
    await el.updateComplete;
    const input = root(el).querySelector<HTMLInputElement>('.find-input')!;
    input.value = 'order';
    input.dispatchEvent(new Event('input'));
    vi.advanceTimersByTime(100);
    expect(root(el).querySelectorAll('.find-ring').length).toBe(0);
    vi.advanceTimersByTime(60);
    await el.updateComplete;
    expect(root(el).querySelectorAll('.find-ring').length).toBe(1);
    expect(root(el).querySelector('.find-count')?.textContent).toBe('1 of 1');
  } finally {
    vi.useRealTimers();
  }
});

test('DIAG-A17-F14 highlights are an overlay: model untouched, dimming applied, clear restores', async () => {
  const el = await mount();
  const before = JSON.stringify(el.model.nodes);
  el.find('invoice');
  await el.updateComplete;
  expect(JSON.stringify(el.model.nodes)).toBe(before);
  const rings = root(el).querySelectorAll('.find-ring');
  expect(rings).toHaveLength(2);
  expect(root(el).querySelectorAll('.find-ring.active')).toHaveLength(1);
  expect(root(el).querySelector('.frame')!.classList.contains('finding-dim')).toBe(true);
  expect(root(el).querySelectorAll('.diagram-node.find-other')).toHaveLength(3);
  el.searchDimNonMatches = false;
  await el.updateComplete;
  expect(root(el).querySelector('.frame')!.classList.contains('finding-dim')).toBe(false);
  el.clearHighlights();
  await el.updateComplete;
  expect(root(el).querySelectorAll('.find-ring')).toHaveLength(0);
  expect(root(el).querySelectorAll('.find-match,.find-other')).toHaveLength(0);
});

test('DIAG-A17-F14 connectors between two matches keep full opacity', async () => {
  const el = await mount();
  el.model.addConnector({ id: 'c1', source: { nodeId: 'n0' }, target: { nodeId: 'n2' } });
  el.model.addConnector({ id: 'c2', source: { nodeId: 'n0' }, target: { nodeId: 'n1' } });
  el.requestUpdate();
  el.find('invoice');
  await el.updateComplete;
  const c = (id: string) => root(el).querySelector(`[data-connector-id="${id}"]`)!;
  expect(c('c1').classList.contains('find-link')).toBe(true);
  expect(c('c2').classList.contains('find-other')).toBe(true);
});

test('DIAG-A17-F15 next/previous wrap, boundary disabling, events and announcement', async () => {
  const el = await mount();
  const changes: unknown[] = [];
  el.addEventListener('war-active-match-change', (e) => changes.push((e as CustomEvent).detail));
  el.find('invoice');
  expect(changes.at(-1)).toEqual({ index: 0, id: 'n0', total: 2 });
  expect(el.findNext()).toBe(true);
  expect(changes.at(-1)).toEqual({ index: 1, id: 'n2', total: 2 });
  expect(el.findNext()).toBe(true);
  expect(changes.at(-1)).toMatchObject({ index: 0 });
  el.searchWrapAround = false;
  expect(el.findPrevious()).toBe(false);
  el.openFind();
  await el.updateComplete;
  expect(root(el).querySelector<HTMLButtonElement>('.find-prev')!.disabled).toBe(true);
  expect(root(el).querySelector<HTMLButtonElement>('.find-next')!.disabled).toBe(false);
  expect(root(el).textContent).toContain('Match 1 of 2: Invoice');
});

test('DIAG-A17-F15 Enter, Shift+Enter, F3 step; active match is scrolled into view with margin', async () => {
  const el = await mount();
  el.find('product');
  const n = el.model.getNode('n4')!;
  const v = el.viewport;
  const left = n.x * v.zoom + v.x, top = n.y * v.zoom + v.y;
  expect(top).toBeGreaterThanOrEqual(24 - 1);
  expect(top + n.height * v.zoom).toBeLessThanOrEqual(v.height - 24 + 1);
  expect(left).toBeGreaterThanOrEqual(0);
  el.find('invoice');
  root(el).querySelector('.frame')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'F3', bubbles: true }));
  expect((el as unknown as { findIndex: number }).findIndex).toBe(1);
  root(el).querySelector('.frame')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'F3', shiftKey: true, bubbles: true }));
  expect((el as unknown as { findIndex: number }).findIndex).toBe(0);
  el.openFind();
  await el.updateComplete;
  const input = root(el).querySelector<HTMLInputElement>('.find-input')!;
  input.value = 'invoice';
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  expect((el as unknown as { findIndex: number }).findIndex).toBe(1);
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', shiftKey: true, bubbles: true }));
  expect((el as unknown as { findIndex: number }).findIndex).toBe(0);
});
