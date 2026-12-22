import { afterEach, expect, test, vi } from 'vitest';
import { tooltipAppearanceStyles } from './tooltip-appearance.js';
import { tooltipSurfaceStyles } from './tooltip-surface.js';
import { WarTooltip } from './war-tooltip.js';
import './full.js'; // positions are read right after opening

const geometry = vi.hoisted(() => ({
  arrow: vi.fn(),
  shift: vi.fn(),
}));
vi.mock('@floating-ui/dom', () => ({
  autoUpdate: (_anchor: unknown, _panel: HTMLElement, update: () => void) => {
    update();
    return () => undefined;
  },
  computePosition: (
    _anchor: unknown,
    _panel: HTMLElement,
    options: { placement: string },
  ) =>
    Promise.resolve({
      x: 40,
      y: 30,
      placement: options.placement,
      middlewareData: { arrow: { x: 14 } },
    }),
  offset: vi.fn(),
  flip: vi.fn(),
  size: vi.fn(),
  arrow: geometry.arrow,
  shift: geometry.shift,
  platform: {},
}));

async function add(
  props: Partial<WarTooltip> = {},
  mount: HTMLElement = document.body,
) {
  const tip = new WarTooltip();
  const trigger = document.createElement('button');
  trigger.textContent = 'Report options';
  tip.append(trigger);
  Object.assign(tip, { content: 'Read the report before exporting' }, props);
  mount.append(tip);
  await tip.updateComplete;
  await Promise.resolve();
  return {
    tip,
    trigger,
    panel: tip.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!,
  };
}

function hover(trigger: HTMLElement) {
  trigger.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'mouse' }),
  );
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

test('TOOL-A06-F01 changes size and compact spacing with scalable tokens', async () => {
  const { panel, tip } = await add({ open: true });
  expect(panel.dataset.size).toBe('medium');
  tip.size = 'large';
  tip.density = 'compact';
  await tip.updateComplete;
  expect(panel.dataset.size).toBe('large');
  expect(panel.dataset.density).toBe('compact');
  expect(tooltipAppearanceStyles.cssText).toContain('--war-tooltip-font-size');
  expect(tooltipAppearanceStyles.cssText).toContain(
    'var(--war-font-size-lg, 1.25rem)',
  );
  expect(tooltipAppearanceStyles.cssText).toContain(
    'var(--war-font-size-xs, 0.75rem)',
  );
});

test('TOOL-A06-F02 updates fixed and theme-following color pairs live', async () => {
  const { panel, tip } = await add({ open: true });
  expect(panel.dataset.variant).toBe('auto');
  for (const variant of ['dark', 'light', 'brand', 'auto'] as const) {
    tip.variant = variant;
    await tip.updateComplete;
    expect(panel.dataset.variant).toBe(variant);
    expect(tip.open).toBe(true);
  }
  expect(tooltipAppearanceStyles.cssText).toContain('--war-color-on-primary');
  expect(tooltipAppearanceStyles.cssText).toContain(
    '@media (forced-colors: active)',
  );
});

test('TOOL-A06-F03 shares border and backdrop tokens between the surface and its arrow', async () => {
  const { panel, tip } = await add({ open: true, arrow: true });
  tip.style.setProperty('--war-tooltip-border-color', 'currentColor');
  tip.style.setProperty('--war-tooltip-radius', '1rem');
  tip.style.setProperty('--war-tooltip-shadow', '0 0 0 1px currentColor');
  expect(panel.querySelector('span[part=arrow]')).toBeTruthy();
  expect(tooltipAppearanceStyles.cssText).toContain(
    '--war-tooltip-arrow-border-color,',
  );
  expect(tooltipAppearanceStyles.cssText).toContain(
    'var(--war-tooltip-shadow, none)',
  );
  expect(tooltipAppearanceStyles.cssText).toContain('--war-tooltip-radius');
});

test('TOOL-A06-F04 honors numeric width, logical alignment and wrapping', async () => {
  const { tip, panel } = await add({
    open: true,
    textAlign: 'end',
    maxWidth: 160,
  });
  expect(panel.style.getPropertyValue('--_tip-align')).toBe('end');
  expect(panel.style.getPropertyValue('--_tip-max')).toBe('160px');
  tip.textAlign = 'center';
  await tip.updateComplete;
  expect(panel.style.getPropertyValue('--_tip-align')).toBe('center');
  expect(tooltipAppearanceStyles.cssText).toContain('text-wrap: balance;');
  expect(tooltipAppearanceStyles.cssText).toContain('overflow-wrap: anywhere;');
});

test('TOOL-A06-F05 integrates the decorative arrow and removes it when disabled', async () => {
  const { tip, panel } = await add({
    open: true,
    arrow: true,
    arrowShape: 'diamond',
    arrowSize: 14,
    arrowOffset: 11,
  });
  const arrow = panel.querySelector<HTMLElement>('[part=arrow]')!;
  expect(arrow.dataset.shape).toBe('diamond');
  expect(arrow.hidden).toBe(false);
  expect(arrow.getAttribute('aria-hidden')).toBe('true');
  expect(panel.style.getPropertyValue('--_arrow-size')).toBe('14px');
  expect(geometry.arrow).toHaveBeenCalledWith({ element: arrow, padding: 11 });
  tip.arrow = false;
  await tip.updateComplete;
  expect(arrow.hidden).toBe(true);
});

test('TOOL-A06-F06 exposes a localized severity name, visible icon and border state', async () => {
  const { tip, panel, trigger } = await add({ open: true, type: 'warning' });
  const descriptionId = trigger.getAttribute('aria-describedby')!;
  expect(document.getElementById(descriptionId)?.textContent).toContain(
    'Warning',
  );
  expect(panel.querySelector('[part=title]')?.textContent).toBe('Warning');
  const icon = panel.querySelector('[part=icon]');
  expect(icon?.textContent?.trim()).toBe('!');
  expect(icon?.getAttribute('aria-hidden')).toBe('true');
  tip.type = 'success';
  await tip.updateComplete;
  expect(panel.dataset.type).toBe('success');
  expect(panel.querySelector('[part=title]')?.textContent).toBe('Success');
});

test('TOOL-A06-F07 limits backdrop effects and preserves the opaque fallback', async () => {
  const { tip, panel } = await add({
    open: true,
    opacity: 0.1,
    blurRadius: 120,
  });
  expect(panel.style.getPropertyValue('--_tip-opacity')).toBe('0.92');
  expect(panel.style.getPropertyValue('--_tip-blur')).toBe('24px');
  tip.opacity = null;
  tip.blurRadius = null;
  await tip.updateComplete;
  expect(panel.style.getPropertyValue('--_tip-opacity')).toBe('');
  expect(panel.style.getPropertyValue('--_tip-blur')).toBe('');
  expect(tooltipAppearanceStyles.cssText).toContain(
    '--_tip-fill: var(--_tip-surface);',
  );
  expect(tooltipAppearanceStyles.cssText).toContain(
    '@supports (backdrop-filter:',
  );
});

test('TOOL-A06-F08 transfers layering and appearance to an explicit portal', async () => {
  const destination = document.createElement('div');
  document.body.append(destination);
  const { tip, panel } = await add({
    open: true,
    container: destination,
    variant: 'brand',
    zIndex: 2300,
  });
  const portal = destination.querySelector('[data-war-tooltip-portal]')!;
  const surface =
    portal.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!;
  expect(panel.hidden).toBe(true);
  expect(surface.dataset.variant).toBe('brand');
  expect(surface.style.getPropertyValue('--_tip-z-index')).toBe('2300');
  tip.zIndex = 2500;
  await tip.updateComplete;
  expect(surface.style.getPropertyValue('--_tip-z-index')).toBe('2500');
});

test('TOOL-A06-F09 reserves an authored print slot and always hides floating print surfaces', async () => {
  const { tip } = await add({ open: true, print: 'static' });
  const list = document.createElement('ul');
  list.slot = 'print';
  list.append(document.createElement('li'));
  list.firstElementChild!.textContent = 'Report options: export formats';
  tip.append(list);
  const slot =
    tip.shadowRoot!.querySelector<HTMLSlotElement>('slot[name=print]')!;
  expect(slot.assignedElements()).toEqual([list]);
  expect(slot.parentElement?.dataset.print).toBe('static');
  expect(tooltipSurfaceStyles.cssText).toContain('display: none !important;');
  tip.print = 'hide';
  await tip.updateComplete;
  expect(slot.parentElement?.dataset.print).toBe('hide');
});

test('TOOL-A06-F10 opens label tips immediately and keeps an explicit trigger name', async () => {
  vi.useFakeTimers();
  const { tip, trigger, panel } = await add({ variant: 'label' });
  trigger.setAttribute('aria-label', 'Export');
  hover(trigger);
  expect(tip.open).toBe(true);
  expect(panel.dataset.variant).toBe('label');
  expect(trigger.getAttribute('aria-label')).toBe('Export');
  expect(tooltipAppearanceStyles.cssText).toContain(
    '--war-tooltip-label-height',
  );
  const { tip: delayed, trigger: another } = await add({
    variant: 'label',
    openDelay: 25,
  });
  hover(another);
  expect(delayed.open).toBe(false);
  await vi.advanceTimersByTimeAsync(25);
  expect(delayed.open).toBe(true);
});

test('TOOL-A06-F11 exposes compatible bubble parts and authored icon and action slots', async () => {
  const { tip, panel } = await add({
    open: true,
    interactive: true,
    title: 'Report details',
  });
  const customIcon = document.createElement('span');
  customIcon.slot = 'icon';
  customIcon.textContent = '★';
  const action = document.createElement('button');
  action.slot = 'actions';
  action.textContent = 'Download';
  tip.append(customIcon, action);
  expect(panel.getAttribute('part')?.split(' ')).toEqual(['tooltip', 'bubble']);
  expect(panel.querySelector('[part=title]')?.textContent).toBe(
    'Report details',
  );
  expect(
    panel.querySelector<HTMLSlotElement>('slot[name=icon]')?.assignedElements(),
  ).toEqual([customIcon]);
  expect(
    panel
      .querySelector<HTMLSlotElement>('slot[name=actions]')
      ?.assignedElements(),
  ).toEqual([action]);
  expect(panel.getAttribute('role')).toBe('dialog');
  expect(panel.querySelector('[data-text]')?.textContent).toBe(
    'Read the report before exporting',
  );
});

test('TOOL-A06-F12 reserves skeleton space through fast completions and announces loading politely', async () => {
  vi.useFakeTimers();
  const { tip, panel } = await add({
    open: true,
    skeleton: true,
    skeletonMinDuration: 200,
    loading: true,
  });
  const skeleton = panel.querySelector<HTMLElement>('[part=skeleton]')!;
  expect(skeleton.hidden).toBe(false);
  expect(skeleton.getAttribute('aria-hidden')).toBe('true');
  expect(panel.querySelector('[role=status]')?.textContent).toBe('Loading…');
  expect(panel.querySelector('[role=status]')?.getAttribute('aria-live')).toBe(
    'polite',
  );
  await vi.advanceTimersByTimeAsync(20);
  tip.loading = false;
  tip.content = 'Loaded report';
  await tip.updateComplete;
  await vi.advanceTimersByTimeAsync(179);
  expect(skeleton.hidden).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  expect(skeleton.hidden).toBe(true);
  expect(panel.hasAttribute('data-skeleton-enabled')).toBe(true);
  expect(panel.querySelector('[data-content]')?.getAttribute('aria-busy')).toBe(
    'false',
  );
});
