import { afterEach, describe, expect, it } from 'vitest';
import './war-dashboard-layout.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';
import { dashboardChromePresets } from './dashboard-chrome-presets.js';
import { DASHBOARD_TOKEN_NAMES } from './dashboard-token-names.js';
import { dashboardStyles } from './dashboard-styles.js';
import { styles as pointerStyles } from './dashboard-pointer-styles.js';

afterEach(() => document.body.replaceChildren());

async function make() {
  const el = document.createElement(
    'war-dashboard-layout',
  ) as WarDashboardLayout;
  el.containerWidth = 1200;
  el.items = [{ id: 'a', x: 0, y: 0, w: 4, h: 2, title: 'A long title' }];
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const css = dashboardStyles.cssText + pointerStyles.cssText;

describe('war-dashboard-layout tokens', () => {
  it('lists every token the stylesheets read, and only those', () => {
    const read = new Set(
      [...css.matchAll(/--war-dash-([a-z][a-z-]*[a-z])/g)].map((m) => m[1]),
    );
    const listed = DASHBOARD_TOKEN_NAMES.split(' ');
    expect([...read].filter((name) => !listed.includes(name!))).toEqual([]);
    expect(listed.filter((name) => !read.has(name))).toEqual([]);
  });

  it('returns every listed token and declares none on :root', async () => {
    const el = await make();
    expect(Object.keys(el.getTokens())).toHaveLength(
      DASHBOARD_TOKEN_NAMES.split(' ').length,
    );
    expect(css).not.toContain(':root');
  });

  it('gives the title its full text as a tooltip and the grid its class', async () => {
    const el = await make();
    const root = el.shadowRoot!;
    expect(root.querySelector('.title')!.getAttribute('title')).toBe(
      'A long title',
    );
    expect(root.querySelector('.grid')!.classList).toContain('war-dash');
  });

  it('draws again when its own spacing transition ends, not when it starts', async () => {
    const el = await make();
    let updates = 0;
    el.addController({ hostUpdate: () => updates++ });
    const fire = async (node: Element, type: string) => {
      node.dispatchEvent(new Event(type));
      await el.updateComplete;
    };
    await fire(el, 'transitionrun');
    expect(updates).toBe(0);
    await fire(el, 'transitionend');
    await fire(el, 'transitioncancel');
    expect(updates).toBe(2);
    expect(el.getTokens()['--war-dash-density-scale']).toBeDefined();
  });

  it('keeps an explicit padding of 0 apart from an unset one', async () => {
    const el = await make();
    const set = () => (el as unknown as { paddingSet?: number }).paddingSet;
    expect([el.padding, set()]).toEqual([0, undefined]);
    el.padding = 0;
    expect([el.padding, set()]).toEqual([0, 0]);
  });

  it('keeps every chrome preset to tokens', () => {
    for (const preset of Object.values(dashboardChromePresets))
      for (const name of Object.keys(preset))
        expect(name.startsWith('--war-dash-')).toBe(true);
  });
});
