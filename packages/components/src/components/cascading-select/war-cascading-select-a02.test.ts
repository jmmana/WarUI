import { afterEach, expect, test, vi } from 'vitest';
import {
  cascadingSelectAll,
  cascadingSelectClick,
  cascadingSelectKey,
  cascadingSelectMake as make,
  cascadingSelectOption,
  cascadingSelectPart,
} from './cascading-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

test('CASC-A02-F01 renders a column per level, marks the path and sets the width', async () => {
  const el = await make({ open: true, columnWidth: '10rem' });
  await cascadingSelectClick(el, 'Colombia');
  await cascadingSelectClick(el, 'Antioquia');
  expect(cascadingSelectAll(el, '.column')).toHaveLength(3);
  expect(cascadingSelectOption(el, 'Colombia')!.dataset['path']).toBe('true');
  expect(
    cascadingSelectPart(el, '.popup')!.style.getPropertyValue('--_col-width'),
  ).toBe('10rem');
});

test('CASC-A02-F02 opens on click or on hover and touch falls back to click', async () => {
  vi.useFakeTimers();
  const el = await make({ open: true, expandTrigger: 'hover', hoverDelay: 50 });
  cascadingSelectOption(el, 'México')!.dispatchEvent(
    new MouseEvent('mouseenter'),
  );
  vi.advanceTimersByTime(60);
  await el.updateComplete;
  expect(cascadingSelectAll(el, '.column')).toHaveLength(2);
  const clicked = await make({ open: true });
  cascadingSelectOption(clicked, 'México')!.dispatchEvent(
    new MouseEvent('mouseenter'),
  );
  vi.advanceTimersByTime(60);
  await clicked.updateComplete;
  expect(cascadingSelectAll(clicked, '.column')).toHaveLength(1);
  await cascadingSelectClick(el, 'Colombia');
  expect(cascadingSelectAll(el, '.column')).toHaveLength(2);
});

test('CASC-A02-F03 waits for the hover delay before switching branches', async () => {
  vi.useFakeTimers();
  const el = await make({
    open: true,
    expandTrigger: 'hover',
    hoverDelay: 200,
  });
  const colombia = cascadingSelectOption(el, 'Colombia')!;
  const mexico = cascadingSelectOption(el, 'México')!;
  colombia.dispatchEvent(new MouseEvent('mouseenter'));
  vi.advanceTimersByTime(100);
  mexico.dispatchEvent(new MouseEvent('mouseenter'));
  vi.advanceTimersByTime(150);
  await el.updateComplete;
  expect(el.expandedPath.map((n) => n.value)).toEqual([]);
  vi.advanceTimersByTime(100);
  await el.updateComplete;
  expect(el.expandedPath.map((n) => n.value)).toEqual(['mx']);
});

test('CASC-A02-F04 flips above the field when there is no room below and honours placement', async () => {
  const el = await make({ open: true, placement: 'bottom-end', offset: 8 });
  const popup = cascadingSelectPart(el, '.popup')!;
  expect(popup.dataset['align']).toBe('end');
  expect(popup.style.getPropertyValue('--_offset')).toBe('8px');
  const top = await make({ open: true, placement: 'top-start', flip: false });
  expect(cascadingSelectPart(top, '.popup')!.dataset['vertical']).toBe('top');
  const flipping = await make({ placement: 'bottom-start' });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({
    top: 700,
    bottom: 730,
    height: 200,
  } as DOMRect);
  Object.defineProperty(window, 'innerHeight', {
    value: 760,
    configurable: true,
  });
  flipping.open = true;
  await flipping.updateComplete;
  await flipping.updateComplete;
  expect(cascadingSelectPart(flipping, '.popup')!.dataset['vertical']).toBe(
    'top',
  );
});

test('CASC-A02-F05 sets a maximum height that makes the column scroll', async () => {
  const el = await make({ open: true, maxHeight: '8rem' });
  expect(
    cascadingSelectPart(el, '.popup')!.style.getPropertyValue('--_max-height'),
  ).toBe('8rem');
});

test('CASC-A02-F06 switches between columns, menu and accordion layouts', async () => {
  const el = await make({ open: true, display: 'menu' });
  expect(cascadingSelectPart(el, '.popup')!.dataset['display']).toBe('menu');
  el.display = 'accordion';
  await el.updateComplete;
  await cascadingSelectClick(el, 'Colombia');
  expect(cascadingSelectAll(el, '.accordion')).toHaveLength(2);
  expect(cascadingSelectAll(el, '.column')).toHaveLength(0);
});

test('CASC-A02-F07 drills down on small screens with a back button', async () => {
  const el = await make({ open: true, compactMode: 'always' });
  await cascadingSelectClick(el, 'Colombia');
  expect(cascadingSelectAll(el, '.column')).toHaveLength(1);
  expect(cascadingSelectOption(el, 'Antioquia')).toBeTruthy();
  cascadingSelectPart(el, '.back')!.click();
  await el.updateComplete;
  expect(cascadingSelectOption(el, 'Colombia')).toBeTruthy();
  el.compactMode = 'never';
  await el.updateComplete;
  expect(cascadingSelectPart(el, '.popup')!.dataset['compact']).toBe('false');
});

test('CASC-A02-F08 shows the path in a header and navigates on click', async () => {
  const el = await make({ open: true, pathHeader: true });
  await cascadingSelectClick(el, 'Colombia');
  await cascadingSelectClick(el, 'Antioquia');
  const crumbs = cascadingSelectAll(el, '.crumb');
  expect(crumbs.map((c) => c.textContent?.trim())).toEqual([
    'Colombia',
    'Antioquia',
  ]);
  const clicks: unknown[] = [];
  el.addEventListener('war-pathclick', (e) =>
    clicks.push((e as CustomEvent).detail),
  );
  crumbs[0]!.click();
  await el.updateComplete;
  expect(el.expandedPath).toHaveLength(1);
  expect(clicks).toHaveLength(1);
});

test('CASC-A02-F09 uses custom expand and loading icons', async () => {
  const el = await make({ open: true, expandIcon: '>>' });
  expect(cascadingSelectPart(el, '.expand')!.textContent).toBe('>>');
  const lazy = await make(
    {
      open: true,
      loadingIcon: '...',
      loadData: () => new Promise(() => undefined),
    },
    [{ value: 'a', label: 'A', isLeaf: false }],
  );
  await cascadingSelectClick(lazy, 'A');
  expect(cascadingSelectPart(lazy, '.expand')!.textContent).toBe('...');
});

test('CASC-A02-F10 scrolls the active option into view and can be switched off', async () => {
  const scroll = vi.fn();
  Element.prototype.scrollIntoView = scroll;
  const el = await make({ scrollBehavior: 'auto' });
  el.open = true;
  await el.updateComplete;
  expect(scroll).toHaveBeenCalledWith({ block: 'nearest', behavior: 'auto' });
  await new Promise((r) => setTimeout(r, 10));
  scroll.mockClear();
  const off = await make({ scrollToActive: false });
  off.open = true;
  await off.updateComplete;
  expect(scroll).not.toHaveBeenCalled();
});

test('CASC-A02-F11 controls open state, closing on select and reports it', async () => {
  const el = await make({});
  const seen: boolean[] = [];
  el.addEventListener('war-openchange', (e) =>
    seen.push((e as CustomEvent<{ open: boolean }>).detail.open),
  );
  el.open = true;
  await el.updateComplete;
  await cascadingSelectClick(el, 'México');
  await cascadingSelectClick(el, 'Jalisco');
  await cascadingSelectClick(el, 'Guadalajara');
  expect(el.open).toBe(false);
  expect(seen).toEqual([true, false]);
  const stay = await make({
    open: true,
    closeOnSelect: false,
    changeOnSelect: true,
  });
  await cascadingSelectClick(stay, 'México');
  expect(stay.open).toBe(true);
  el.show();
  await el.updateComplete;
  await cascadingSelectKey(el, 'Escape');
  expect(el.open).toBe(false);
});

test('CASC-A02-F12 keeps the popup open inline with a fixed height', async () => {
  const el = await make({ inline: true, height: '10rem' });
  expect(cascadingSelectPart(el, '.popup')).toBeTruthy();
  el.hide();
  await el.updateComplete;
  expect(cascadingSelectPart(el, '.popup')).toBeTruthy();
});
