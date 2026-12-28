import { afterEach, describe, expect, it, vi } from 'vitest';
import './full.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';

afterEach(() => document.body.replaceChildren());

async function make(setup: (el: WarDashboardLayout) => void = () => {}) {
  const el = document.createElement(
    'war-dashboard-layout',
  ) as WarDashboardLayout;
  el.containerWidth = 1200;
  el.items = [
    { id: 'a', x: 0, y: 0, w: 4, h: 2, title: 'A' },
    { id: 'b', x: 4, y: 0, w: 4, h: 2, title: 'B', locked: true },
  ];
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const tile = (el: WarDashboardLayout, id: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`.tile[data-id="${id}"]`)!;

const count = (el: Element, type: string) => {
  const details: unknown[] = [];
  el.addEventListener(type, (e) => details.push((e as CustomEvent).detail));
  return details;
};

describe('war-dashboard-layout states', () => {
  it('announces a theme or density only when it changes', async () => {
    const el = await make();
    const themes = count(el, 'war-theme-change');
    const densities = count(el, 'war-density-change');
    el.setTheme('dark');
    el.setTheme('dark');
    el.density = 'compact';
    await el.updateComplete;
    expect(themes).toHaveLength(1);
    expect(densities).toEqual([
      { density: 'compact', previous: 'comfortable' },
    ]);
  });

  it('marks edit mode, editable and locked panels', async () => {
    const el = await make((d) => (d.editable = true));
    const grid = el.shadowRoot!.querySelector('.grid')!;
    expect(grid.hasAttribute('data-edit-mode')).toBe(true);
    expect(tile(el, 'a').hasAttribute('data-editing')).toBe(true);
    expect(tile(el, 'b').hasAttribute('data-editing')).toBe(false);
    expect(tile(el, 'b').getAttribute('aria-disabled')).toBe('true');
  });

  it('has the dragging state before the start event and none after the end one', async () => {
    const el = await make((d) => (d.editable = true));
    const seen: boolean[] = [];
    for (const type of ['war-drag-start', 'war-drag-end'])
      el.addEventListener(type, () =>
        seen.push(tile(el, 'a').hasAttribute('data-dragging')),
      );
    const press = (key: string) =>
      tile(el, 'a').dispatchEvent(
        new KeyboardEvent('keydown', { key, bubbles: true }),
      );
    press(' ');
    await el.updateComplete;
    press('Escape');
    await el.updateComplete;
    expect(seen).toEqual([true, false]);
    expect(tile(el, 'a').hasAttribute('data-dragging')).toBe(false);
  });

  it('updates one panel and refuses values that could load something', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await make();
    expect(el.updateItem('nope', {})).toBe(false);
    el.updateItem('a', {
      tokens: {
        '--war-dash-tile-bg': 'url(//x)',
        '--war-dash-radius-tile': '3px',
        '--other': '1',
      },
    });
    await el.updateComplete;
    const style = tile(el, 'a').style;
    expect(style.getPropertyValue('--war-dash-tile-bg')).toBe('');
    expect(style.getPropertyValue('--war-dash-radius-tile')).toBe('3px');
    expect(style.getPropertyValue('--other')).toBe('1');
    expect(el.getPanel('a')!.tokens).toBeDefined();
  });

  it('with strictTokens keeps only its tokens and leaves them out of layouts', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await make((d) => (d.strictTokens = true));
    el.updateItem('a', {
      tokens: { '--war-dash-radius-tile': '3px', '--other': '1' },
    });
    await el.updateComplete;
    expect(tile(el, 'a').style.getPropertyValue('--other')).toBe('');
    expect(el.getLayout()[0]!.tokens).toBeUndefined();
    el.serializeTokens = true;
    expect(el.getLayout()[0]!.tokens).toBeDefined();
  });

  it('asks tileClass again only for a new input, with cacheTileClass or while dragging', async () => {
    const calls = vi.fn(() => 'kpi');
    const el = await make((d) => {
      d.cacheTileClass = true;
      d.tileClass = calls;
    });
    const first = calls.mock.calls.length;
    el.requestUpdate();
    await el.updateComplete;
    expect(calls.mock.calls.length).toBe(first);
    el.tileClass = () => 'other';
    await el.updateComplete;
    expect(tile(el, 'a').classList).toContain('other');
  });
});
