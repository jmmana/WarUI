import { afterEach, describe, expect, it } from 'vitest';
import './war-dashboard-layout.js';
import type { WarDashboardLayout } from './war-dashboard-layout.js';
import { dashboardChromePresets } from './dashboard-chrome-presets.js';
import { dashboardTokenNames } from './dashboard-token-names.js';
import { dashboardStyles } from './dashboard-styles.js';
import { styles as pointerStyles } from './features/pointer-styles.js';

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
    const listed = dashboardTokenNames.split(' ');
    expect([...read].filter((name) => !listed.includes(name!))).toEqual([]);
    expect(listed.filter((name) => !read.has(name))).toEqual([]);
  });

  it('returns every listed token and declares none on :root', async () => {
    const el = await make();
    expect(Object.keys(el.getTokens())).toHaveLength(
      dashboardTokenNames.split(' ').length,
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

  it('draws again on its own spacing transition only', async () => {
    const el = await make();
    let updates = 0;
    el.addController({ hostUpdate: () => updates++ });
    el.firstElementChild?.dispatchEvent(new Event('transitionrun'));
    await el.updateComplete;
    expect(updates).toBe(0);
    el.dispatchEvent(new Event('transitionrun'));
    await el.updateComplete;
    expect(updates).toBe(1);
  });

  it('keeps every chrome preset to tokens', () => {
    for (const preset of Object.values(dashboardChromePresets))
      for (const name of Object.keys(preset))
        expect(name.startsWith('--war-dash-')).toBe(true);
  });
});
