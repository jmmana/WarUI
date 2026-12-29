import { afterEach, describe, expect, it } from 'vitest';
import { mountZoom, settle } from './__fixtures__/zoom-mount.js';

afterEach(() => document.body.replaceChildren());

const half = { viewport: { x: [0, 50] } };
const find = (root: ParentNode, part: string) =>
  root.querySelector<HTMLElement>(`[data-part="${part}"]`)!;
const press = (el: HTMLElement, key: string) =>
  el.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));

describe('LINE-A10-F17 navigator', () => {
  it('shows the window over the whole axis and centres on a click', async () => {
    const chart = await mountZoom({ navigator: {} }, half);
    const root = chart.shadowRoot!;
    expect(root.querySelector('path[d^="M"]')).not.toBeNull();
    expect(parseFloat(find(root, 'move').style.width)).toBeCloseTo(50, -1);
    const track = root.querySelector<HTMLElement>('.zoom-nav-track')!;
    const x = parseFloat(track.style.width);
    track.dispatchEvent(new MouseEvent('pointerdown', { clientX: x }));
    await settle(chart);
    const [from, to] = chart.getViewport()!.x;
    expect(to).toBeCloseTo(100.5);
    expect(to - from).toBeCloseTo(50, 0);
  });
});

describe('LINE-A10-F18 navigator handles', () => {
  it('resizes and pans with the keys without crossing', async () => {
    const chart = await mountZoom({ navigator: {} }, half);
    const root = chart.shadowRoot!;
    const end = find(root, 'to');
    const before = chart.getViewport()!.x;
    press(end, 'ArrowRight');
    await settle(chart);
    expect(chart.getViewport()!.x[1]).toBeGreaterThan(before[1]);
    press(end, 'Home');
    await settle(chart);
    const [from, to] = chart.getViewport()!.x;
    expect(to).toBeGreaterThan(from);
    press(find(root, 'move'), 'End');
    await settle(chart);
    expect(chart.getViewport()!.x[1]).toBeCloseTo(100.5);
    expect(end.getAttribute('role')).toBe('slider');
  });
});
