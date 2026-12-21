import type { MiddlewareState } from '@floating-ui/dom';
import { afterEach, expect, test, vi } from 'vitest';
import {
  computeAvoidance,
  resolvePlacement,
  createVirtualReference,
} from './tooltip-placement.js';
import { WarTooltip } from './war-tooltip.js';

const geo = vi.hoisted(() => ({
  selected: '',
  overflow: vi.fn(() =>
    Promise.resolve({ top: -100, bottom: -100, left: -100, right: -100 }),
  ),
  position: vi.fn(
    (
      reference: { getBoundingClientRect(): DOMRect },
      _panel: HTMLElement,
      options: { placement: string },
    ) => {
      const { x, y } = reference.getBoundingClientRect();
      return Promise.resolve({
        x,
        y,
        placement: geo.selected || options.placement,
        middlewareData: { arrow: { x: 12, y: 15 } },
      });
    },
  ),
  stop: vi.fn(),
  observe: vi.fn(
    (_anchor: unknown, _panel: HTMLElement, update: () => void) => {
      update();
      return geo.stop;
    },
  ),
  offset: vi.fn(),
  flip: vi.fn(),
  shift: vi.fn(),
  size: vi.fn(),
  arrow: vi.fn(),
}));
vi.mock('@floating-ui/dom', () => ({
  computePosition: geo.position,
  autoUpdate: geo.observe,
  detectOverflow: geo.overflow,
  offset: geo.offset,
  flip: geo.flip,
  shift: geo.shift,
  size: geo.size,
  arrow: geo.arrow,
  platform: {},
}));
const box = (x: number, y: number, width = 20, height = 20) =>
  DOMRect.fromRect({ x, y, width, height });
async function add(props: Partial<WarTooltip> = {}) {
  const tip = new WarTooltip(),
    button = document.createElement('button');
  button.textContent = 'Anchor';
  vi.spyOn(button, 'getBoundingClientRect').mockReturnValue(box(100, 110, 140));
  tip.append(button);
  Object.assign(tip, { open: true, content: 'Help text' }, props);
  document.body.append(tip);
  await tip.updateComplete;
  await Promise.resolve();
  return {
    tip,
    button,
    panel: tip.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!,
  };
}
afterEach(() => {
  document.body.replaceChildren();
  geo.selected = '';
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

test('TOOL-A02-F01 supports twelve live positions', async () => {
  const { tip, panel } = await add();
  for (const side of ['top', 'right', 'bottom', 'left'])
    for (const align of ['', '-start', '-end']) {
      tip.placement = side + align;
      await tip.updateComplete;
      expect(panel.dataset.placement).toBe(side + align);
    }
  expect(tip.open).toBe(true);
});
test('TOOL-A02-F02 ordered fallbacks, padding and switches', async () => {
  const { tip, panel } = await add({
    fallbackPlacements: 'right bottom left',
    padding: 16,
  });
  expect(geo.flip).toHaveBeenLastCalledWith(
    expect.objectContaining({
      fallbackPlacements: ['right', 'bottom', 'left'],
      padding: 16,
    }),
  );
  expect(geo.shift).toHaveBeenLastCalledWith(
    expect.objectContaining({ padding: 16 }),
  );
  geo.selected = 'right';
  tip.refreshPosition();
  await Promise.resolve();
  expect(panel.dataset.side).toBe('right');
  geo.flip.mockClear();
  geo.shift.mockClear();
  tip.setAttribute('flip', 'false');
  tip.setAttribute('shift', 'false');
  await tip.updateComplete;
  expect(geo.flip).not.toHaveBeenCalled();
  expect(geo.shift).not.toHaveBeenCalled();
});
test('TOOL-A02-F03 negative gaps and arrow clearance', async () => {
  const { tip } = await add({
    gap: -2,
    offset: 17,
    arrow: true,
    arrowSize: 14,
  });
  expect(geo.offset).toHaveBeenLastCalledWith({ mainAxis: 5, crossAxis: 17 });
  tip.gap = 12;
  tip.arrow = false;
  await tip.updateComplete;
  expect(geo.offset).toHaveBeenLastCalledWith({ mainAxis: 12, crossAxis: 17 });
});
test('TOOL-A02-F04 aligns and sizes a decorative arrow', async () => {
  const { tip, panel } = await add({
    arrow: true,
    arrowSize: 16,
    arrowOffset: 9,
    arrowShape: 'diamond',
  });
  const arrow = panel.querySelector<HTMLElement>('[part=arrow]')!;
  expect(arrow.hidden).toBe(false);
  expect(arrow.dataset.shape).toBe('diamond');
  expect(panel.style.getPropertyValue('--_arrow-size')).toBe('16px');
  expect(arrow.style.left).toBe('12px');
  expect(arrow.style.bottom).toBe('-8px');
  expect(arrow.getAttribute('aria-hidden')).toBe('true');
  expect(geo.arrow).toHaveBeenLastCalledWith({ element: arrow, padding: 9 });
  tip.arrow = false;
  await tip.updateComplete;
  expect(arrow.hidden).toBe(true);
});
test('TOOL-A02-F05 follows the mouse and reanchors on focus', async () => {
  const { tip, panel, button } = await add({
    open: false,
    followCursor: true,
    autoUpdate: false,
    openDelay: 0,
  });
  geo.selected = 'bottom';
  button.dispatchEvent(
    new PointerEvent('pointerenter', {
      pointerType: 'mouse',
      clientX: 20,
      clientY: 30,
    }),
  );
  await tip.updateComplete;
  expect(panel.style.left).toBe('20px');
  geo.selected = '';
  document.dispatchEvent(
    new PointerEvent('pointermove', {
      pointerType: 'mouse',
      clientX: 44,
      clientY: 55,
    }),
  );
  await Promise.resolve();
  expect(panel.style.left).toBe('44px');
  expect(panel.dataset.side).toBe('bottom');
  button.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
  await Promise.resolve();
  expect(panel.style.left).toBe('100px');
});
test('TOOL-A02-F06 independent boundary and portal preserve the description', async () => {
  const mount = document.createElement('section'),
    boundary = document.createElement('aside');
  boundary.id = 'limit';
  document.body.append(mount, boundary);
  const { tip, panel, button } = await add({
    container: mount,
    boundary: '#limit',
  });
  expect(
    mount
      .querySelector('[data-war-tooltip-portal]')
      ?.shadowRoot?.querySelector('[role=tooltip]')?.textContent,
  ).toBe('Help text');
  expect(panel.hidden).toBe(true);
  expect(button.getAttribute('aria-describedby')).toBeTruthy();
  expect(geo.flip).toHaveBeenLastCalledWith(
    expect.objectContaining({ boundary }),
  );
  tip.hide();
  expect(mount.querySelector('[data-war-tooltip-portal]')).toBeNull();
});
test('TOOL-A02-F07 points, rectangles and moving element bounds', () => {
  expect(
    createVirtualReference({ x: 24, y: 39 })?.getBoundingClientRect(),
  ).toMatchObject({ x: 24, y: 39, width: 0 });
  expect(
    createVirtualReference({
      x: 30,
      y: 40,
      width: 70,
      height: 9,
    })?.getBoundingClientRect(),
  ).toMatchObject({ x: 30, width: 70, height: 9 });
  expect(createVirtualReference({ x: NaN, y: 0 })).toBeUndefined();
  const a = document.createElement('span'),
    b = document.createElement('span');
  document.body.append(a, b);
  vi.spyOn(a, 'getBoundingClientRect').mockReturnValue(box(10, 20, 10, 15));
  const second = vi
    .spyOn(b, 'getBoundingClientRect')
    .mockReturnValue(box(40, 2, 10, 10));
  const union = createVirtualReference([a, b]);
  expect(union?.getBoundingClientRect()).toMatchObject({
    x: 10,
    y: 2,
    width: 40,
    height: 33,
  });
  second.mockReturnValue(box(50, 2, 10, 10));
  expect(union?.getBoundingClientRect().width).toBe(50);
  expect(createVirtualReference(document.createRange())).toBeUndefined();
});
test('TOOL-A02-F08 exact and minimum widths respect CSS maximum', async () => {
  const { tip, panel } = await add({ matchWidth: 'exact', maxWidth: '18rem' });
  expect(panel.style.width).toBe('140px');
  expect(panel.style.getPropertyValue('--_tip-max')).toBe('18rem');
  tip.matchWidth = 'minimum';
  await tip.updateComplete;
  expect(panel.style.minWidth).toContain('140px');
  expect(panel.style.minWidth).toContain('--war-tooltip-max-width');
});
test('TOOL-A02-F09 steers around obstacles and dismisses the oldest when boxed in', async () => {
  const obstacle = document.createElement('div'),
    older = document.createElement('div');
  vi.spyOn(obstacle, 'getBoundingClientRect').mockReturnValue(box(15, 15));
  vi.spyOn(older, 'getBoundingClientRect').mockReturnValue(box(10, 10));
  const state = {
    x: 10,
    y: 10,
    platform: {},
    elements: { reference: obstacle, floating: document.createElement('div') },
    rects: { reference: box(0, 0), floating: box(0, 0) },
  } as unknown as MiddlewareState;
  const bounds = {
    padding: 8,
    rootBoundary: 'viewport' as const,
    boundary: [],
  };
  const dismiss = vi.fn(() => true);
  const clear = computeAvoidance(bounds, () => ({
    elements: [obstacle],
    earlier: [],
    closeOldest: false,
  }));
  const move = await clear.fn(state);
  expect(Math.hypot((move.x ?? 10) - 10, (move.y ?? 10) - 10)).toBe(17);
  geo.overflow.mockResolvedValueOnce({ top: 0, left: 0, right: 0, bottom: 0 });
  const blocked = computeAvoidance(bounds, () => ({
    elements: [],
    earlier: [{ panel: older, dismiss }],
    closeOldest: true,
  }));
  expect(await blocked.fn(state)).toEqual({ reset: true });
  expect(dismiss).toHaveBeenCalledOnce();
});
test('TOOL-A02-F10 motion preserves description and reduced motion skips the exit', async () => {
  const { tip, panel, button } = await add({
    open: false,
    animation: 'scale',
    duration: 180,
  });
  const animation = {
    cancel: vi.fn(),
    finished: Promise.resolve(),
  } as unknown as Animation;
  const animate = vi.spyOn(panel, 'animate').mockReturnValue(animation);
  tip.show();
  await tip.updateComplete;
  expect(animate).toHaveBeenCalledWith(
    expect.arrayContaining([
      expect.objectContaining({ transform: 'scale(.94)' }),
    ]),
    expect.objectContaining({ duration: 180 }),
  );
  expect(button.getAttribute('aria-describedby')).toBeTruthy();
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true,
  } as MediaQueryList);
  tip.hide();
  expect(animate).toHaveBeenCalledOnce();
  expect(panel.hidden).toBe(true);
});
test('TOOL-A02-F11 releases positioning observers and supports explicit refresh', async () => {
  const { tip } = await add();
  expect(geo.observe).toHaveBeenCalledOnce();
  tip.hide();
  expect(geo.stop).toHaveBeenCalledOnce();
  const before = geo.position.mock.calls.length;
  tip.refreshPosition();
  expect(geo.position).toHaveBeenCalledTimes(before);
  tip.autoUpdate = false;
  tip.show();
  await tip.updateComplete;
  expect(geo.observe).toHaveBeenCalledOnce();
  tip.refreshPosition();
  expect(geo.position.mock.calls.length).toBeGreaterThan(before);
});
test('TOOL-A02-F12 logical placements follow writing modes and physical placements stay fixed', () => {
  expect(resolvePlacement('inline-end', true, 'rtl', 'horizontal-tb')).toBe('left');
  expect(resolvePlacement('top-start', true, 'rtl', 'horizontal-tb')).toBe(
    'top-end',
  );
  expect(resolvePlacement('top-start', false, 'rtl', 'horizontal-tb')).toBe(
    'top-start',
  );
  expect(resolvePlacement('inline-start-end', true, 'ltr', 'vertical-rl')).toBe(
    'top-start',
  );
  expect(resolvePlacement('block-start', true, 'ltr', 'vertical-lr')).toBe('left');
  expect(resolvePlacement('right', true, 'rtl', 'vertical-rl')).toBe('right');
});
