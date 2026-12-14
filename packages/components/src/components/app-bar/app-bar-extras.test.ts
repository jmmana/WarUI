import { afterEach, expect, it } from 'vitest';
import './war-app-bar.js';
import { createAppBarController } from './app-bar-controller.js';
import { createAppBarDriver } from './app-bar-testing.js';
import type { WarAppBar } from './war-app-bar.js';

afterEach(() => document.body.replaceChildren());

async function make(
  parent: HTMLElement = document.body,
  props: Partial<WarAppBar> = {},
): Promise<WarAppBar> {
  const bar = document.createElement('war-app-bar') as WarAppBar;
  Object.assign(bar, props);
  parent.append(bar);
  await bar.updateComplete;
  return bar;
}

it('A11-F12 the controller partitions items and tracks scroll state', () => {
  const controller = createAppBarController({
    itemWidths: [80, 80, 80, 80],
    gap: 8,
    overflowWidth: 40,
    resultsId: 'results',
  });
  const seen: number[] = [];
  const stop = controller.subscribe((state) => seen.push(state.visible.length));
  controller.setContainerWidth(1000);
  expect(controller.getState().overflow).toEqual([]);
  expect(controller.getOverflowTriggerProps().hidden).toBe(true);
  controller.setContainerWidth(250);
  expect(controller.getState().visible).toEqual([0, 1]);
  expect(controller.getState().overflow).toEqual([2, 3]);
  controller.toggleOverflow();
  expect(controller.getOverflowTriggerProps()['aria-expanded']).toBe('true');
  controller.setScroll(200);
  expect(controller.getState()).toMatchObject({
    isScrolled: true,
    isHidden: true,
  });
  controller.setScroll(150);
  expect(controller.getState().isHidden).toBe(false);
  expect(controller.getSearchInputProps()['aria-controls']).toBe('results');
  expect(controller.getRootProps().role).toBe('banner');
  stop();
  controller.setScroll(0);
  expect(seen.length).toBeGreaterThan(0);
});

it('A11-F07 the driver clicks nav items, searches and selects a result', async () => {
  const bar = await make(document.body, {
    overflowBehavior: 'scroll',
    items: [
      { id: 'home', label: 'Home', href: '#home' },
      { id: 'stats', label: 'Analytics', href: '#analytics' },
    ],
    showSearch: true,
    searchResults: [{ id: '1', label: 'Éclair' }],
  });
  const driver = createAppBarDriver(bar);
  const submitted: string[] = [];
  bar.addEventListener('war-search-submit', (event) =>
    submitted.push((event as CustomEvent<{ value: string }>).detail.value),
  );
  await driver.search('ecl');
  await driver.selectSearchResult('Éclair');
  expect(submitted).toEqual(['Éclair']);
  await expect(driver.clickNavItem('Missing')).rejects.toThrow(
    'No navigation item',
  );
  await driver.clickNavItem('Analytics');
  await driver.setContainerWidth(320);
  expect(bar.style.inlineSize).toBe('320px');
});

it('A06-F08 a war-ui-config provider sets defaults that the bar can override', async () => {
  const provider = document.createElement('war-ui-config');
  provider.setAttribute('density', 'compact');
  provider.setAttribute('elevate-on-scroll', '');
  document.body.append(provider);
  const inherited = await make(provider);
  const own = await make(provider, { density: 'spacious' });
  expect(inherited.density).toBe('compact');
  expect(inherited.elevateOnScroll).toBe(true);
  expect(own.density).toBe('spacious');
  provider.setAttribute('density', 'spacious');
  await inherited.updateComplete;
  expect(inherited.density).toBe('spacious');
  provider.setAttribute('density', 'comfortable');
  expect(own.density).toBe('spacious');
});
