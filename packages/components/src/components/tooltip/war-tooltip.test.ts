import { afterEach, expect, test, vi } from 'vitest';
import { WarTooltip, type WarTooltipVisibilityDetail } from './war-tooltip.js';

const geometry = vi.hoisted(() => ({
  position: vi.fn((reference: { getBoundingClientRect(): DOMRect }) => {
    const rect = reference.getBoundingClientRect();
    return Promise.resolve({ x: rect.x, y: rect.y });
  }),
  track: vi.fn((_reference: unknown, _panel: unknown, refresh: () => void) => {
    refresh();
    return vi.fn();
  }),
}));

vi.mock('@floating-ui/dom', () => ({
  autoUpdate: geometry.track,
  computePosition: geometry.position,
  flip: vi.fn(),
  offset: vi.fn(),
  shift: vi.fn(),
  size: vi.fn(),
  platform: {},
}));

function pointer(
  target: EventTarget,
  type: string,
  pointerType = 'mouse',
  init: PointerEventInit = {},
): PointerEvent {
  const event = new PointerEvent(type, {
    pointerType,
    pointerId: 1,
    isPrimary: true,
    bubbles: true,
    composed: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

function describedBy(element: HTMLElement) {
  return (element.getAttribute('aria-describedby') ?? '')
    .split(/\s+/)
    .find((id) => id.startsWith('war-tooltip-description-'));
}

async function add(
  options: Partial<WarTooltip> = {},
  parent = document.body,
  setup?: (button: HTMLButtonElement) => void,
) {
  const tooltip = new WarTooltip();
  Object.assign(tooltip, { content: 'Save the current plan' }, options);
  const button = document.createElement('button');
  button.textContent = 'Save';
  setup?.(button);
  tooltip.append(button);
  parent.append(tooltip);
  await tooltip.updateComplete;
  const panel =
    tooltip.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!;
  return { tooltip, button, panel };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

test('TOOL-A01-F01 delays pointer hover and keeps the tooltip shown across the hover gap', async () => {
  vi.useFakeTimers();
  const { tooltip, button, panel } = await add({
    openDelay: 100,
    closeDelay: 70,
  });
  pointer(button, 'pointerenter');
  await vi.advanceTimersByTimeAsync(99);
  expect(tooltip.open).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  expect(tooltip.open).toBe(true);
  expect(panel.getAttribute('role')).toBe('tooltip');
  expect(document.getElementById(describedBy(button)!)?.textContent).toBe(
    'Save the current plan',
  );
  pointer(button, 'pointerleave');
  await vi.advanceTimersByTimeAsync(40);
  pointer(panel, 'pointerenter');
  await vi.advanceTimersByTimeAsync(100);
  expect(tooltip.open).toBe(true);
  pointer(panel, 'pointerleave');
  await vi.advanceTimersByTimeAsync(70);
  expect(tooltip.open).toBe(false);
  pointer(button, 'pointerenter', 'touch');
  await vi.advanceTimersByTimeAsync(600);
  expect(tooltip.open).toBe(false);
});

test('TOOL-A01-F02 focus and blur show the same hint as hover and optionally exclude mouse focus', async () => {
  const { tooltip, button, panel } = await add({
    focusVisibleOnly: true,
    openDelay: 0,
  });
  const matches = vi.spyOn(button, 'matches').mockReturnValue(false);
  button.dispatchEvent(new FocusEvent('focusin'));
  expect(tooltip.open).toBe(false);
  matches.mockReturnValue(true);
  button.dispatchEvent(new FocusEvent('focusin'));
  expect(tooltip.open).toBe(true);
  expect(panel.textContent?.trim()).toBe('Save the current plan');
  button.dispatchEvent(new FocusEvent('focusout'));
  expect(tooltip.open).toBe(false);
  pointer(button, 'pointerenter');
  expect(tooltip.open).toBe(true);
  expect(panel.textContent?.trim()).toBe('Save the current plan');
});

test('TOOL-A01-F03 click toggles state, including when combined with hover, and outside or Escape dismisses', async () => {
  const { tooltip, button } = await add({
    trigger: 'hover click',
    openDelay: 0,
  });
  pointer(button, 'pointerenter');
  button.click();
  expect(tooltip.open).toBe(true);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  button.click();
  expect(tooltip.open).toBe(false);
  button.click();
  pointer(document.body, 'pointerdown');
  expect(tooltip.open).toBe(false);
  button.click();
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(tooltip.open).toBe(false);
  expect(button.getAttribute('aria-expanded')).toBe('false');
});

test('TOOL-A01-F04 stationary touch long press opens after its threshold and consumes only the following touch click', async () => {
  vi.useFakeTimers();
  const { tooltip, button } = await add({
    trigger: 'longpress',
    longPressDelay: 170,
  });
  const activated = vi.fn();
  button.addEventListener('click', activated);
  pointer(button, 'pointerdown', 'touch');
  await vi.advanceTimersByTimeAsync(169);
  expect(tooltip.open).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  expect(tooltip.open).toBe(true);
  pointer(button, 'pointerup', 'touch');
  expect(tooltip.open).toBe(false);
  expect(
    pointer(button, 'click', 'touch', { cancelable: true, detail: 1 })
      .defaultPrevented,
  ).toBe(true);
  expect(activated).not.toHaveBeenCalled();
  pointer(button, 'pointerdown', 'touch');
  pointer(button, 'pointermove', 'touch', { clientX: 32 });
  await vi.advanceTimersByTimeAsync(170);
  expect(tooltip.open).toBe(false);
  button.click();
  expect(activated).toHaveBeenCalledOnce();
});

test('TOOL-A01-F05 manual methods, property and controlled requests report actual visibility changes', async () => {
  const { tooltip } = await add({ trigger: 'manual', controlled: true });
  const requests = vi.fn();
  const shown = vi.fn();
  const hidden = vi.fn();
  tooltip.addEventListener('war-open-request', requests);
  tooltip.addEventListener('war-show', shown);
  tooltip.addEventListener('war-hide', hidden);
  expect(tooltip.show()).toBe(false);
  expect(requests).toHaveBeenCalledOnce();
  expect(shown).not.toHaveBeenCalled();
  tooltip.open = true;
  await tooltip.updateComplete;
  expect(shown).toHaveBeenCalledOnce();
  expect(tooltip.hide()).toBe(false);
  expect(tooltip.open).toBe(true);
  tooltip.addEventListener(
    'war-open-request',
    () => {
      tooltip.open = false;
    },
    { once: true },
  );
  expect(tooltip.hide()).toBe(true);
  await tooltip.updateComplete;
  expect(hidden).toHaveBeenCalledOnce();

  const pending = new WarTooltip();
  pending.content = 'Ready';
  pending.append(document.createElement('button'));
  pending.show();
  document.body.append(pending);
  await pending.updateComplete;
  expect(pending.open).toBe(true);
  pending.remove();
  expect(
    pending.shadowRoot?.querySelector('[part~=tooltip]')?.hasAttribute('hidden'),
  ).toBe(true);
});

test('TOOL-A01-F06 optional scroll dismissal uses ancestor events and activation preserves focus', async () => {
  const container = document.createElement('div');
  document.body.append(container);
  const { tooltip, button } = await add(
    { dismissOn: 'escape scroll activation' },
    container,
  );
  button.focus();
  tooltip.show();
  document.body.append(document.createElement('aside'));
  document.querySelector('aside')?.dispatchEvent(new Event('scroll'));
  expect(tooltip.open).toBe(true);
  container.dispatchEvent(new Event('scroll'));
  expect(tooltip.open).toBe(false);
  expect(document.activeElement).toBe(button);
  tooltip.dismissOn = 'escape activation';
  tooltip.show();
  container.dispatchEvent(new Event('scroll'));
  expect(tooltip.open).toBe(true);
  button.click();
  expect(tooltip.open).toBe(false);
  expect(document.activeElement).toBe(button);
});

test('TOOL-A01-F07 wrapper describes and opens for a disabled trigger without enabling it', async () => {
  const { tooltip, button } = await add(
    { wrapDisabled: true, openDelay: 0, content: 'Choose a plan first' },
    undefined,
    (element) => {
      element.disabled = true;
    },
  );
  const wrapper =
    tooltip.shadowRoot!.querySelector<HTMLElement>('[part=trigger]')!;
  expect(wrapper.tabIndex).toBe(0);
  expect(button.disabled).toBe(true);
  expect(
    tooltip.shadowRoot?.getElementById(describedBy(wrapper)!)?.textContent,
  ).toBe('Choose a plan first');
  pointer(wrapper, 'pointerenter');
  expect(tooltip.open).toBe(true);
  button.disabled = false;
  await new Promise((resolve) => setTimeout(resolve, 0));
  expect(wrapper.hasAttribute('tabindex')).toBe(false);
  expect(describedBy(button)).toBeDefined();
});

test('TOOL-A01-F08 overflow is measured in both directions and follows resize while hovered', async () => {
  const { tooltip, button, panel } = await add({
    content: '',
    onlyWhenTruncated: true,
    openDelay: 0,
  });
  const size = {
    clientWidth: 60,
    scrollWidth: 60,
    clientHeight: 22,
    scrollHeight: 22,
  };
  for (const key of Object.keys(size) as (keyof typeof size)[])
    Object.defineProperty(button, key, { get: () => size[key] });
  pointer(button, 'pointerenter');
  expect(tooltip.open).toBe(false);
  size.scrollHeight = 44;
  window.dispatchEvent(new Event('resize'));
  expect(tooltip.open).toBe(true);
  expect(panel.textContent?.trim()).toBe('Save');
  size.scrollHeight = 22;
  window.dispatchEvent(new Event('resize'));
  expect(tooltip.open).toBe(false);
});

test('TOOL-A01-F09 declared groups warm up after hover and expire independently', async () => {
  vi.useFakeTimers();
  const a = await add({
    group: 'toolbar',
    openDelay: 100,
    warmup: 300,
    closeDelay: 0,
  });
  const b = await add({
    group: 'toolbar',
    openDelay: 100,
    warmup: 300,
    closeDelay: 0,
  });
  const other = await add({ group: 'other', openDelay: 100, closeDelay: 0 });
  pointer(a.button, 'pointerenter');
  await vi.advanceTimersByTimeAsync(100);
  expect(a.tooltip.open).toBe(true);
  pointer(a.button, 'pointerleave');
  pointer(b.button, 'pointerenter');
  expect(b.tooltip.open).toBe(true);
  pointer(b.button, 'pointerleave');
  pointer(other.button, 'pointerenter');
  expect(other.tooltip.open).toBe(false);
  await vi.advanceTimersByTimeAsync(300);
  pointer(a.button, 'pointerenter');
  expect(a.tooltip.open).toBe(false);
  await vi.advanceTimersByTimeAsync(100);
  expect(a.tooltip.open).toBe(true);
});

test('TOOL-A01-F10 external selector and viewport point support positioning and missing targets safely', async () => {
  const anchor = document.createElement('button');
  anchor.id = 'external';
  anchor.setAttribute('aria-describedby', 'existing');
  document.body.append(anchor);
  const box = vi
    .spyOn(anchor, 'getBoundingClientRect')
    .mockReturnValue(DOMRect.fromRect({ x: 30, y: 50 }));
  const { tooltip, panel } = await add({
    trigger: 'manual',
    target: '#external',
  });
  expect(tooltip.show()).toBe(true);
  await Promise.resolve();
  expect(panel.style.left).toBe('30px');
  expect(anchor.getAttribute('aria-describedby')).toContain('existing');
  box.mockReturnValue(DOMRect.fromRect({ x: 60, y: 50 }));
  geometry.track.mock.lastCall?.[2]();
  await Promise.resolve();
  expect(panel.style.left).toBe('60px');

  tooltip.anchor = { x: 190, y: 90 };
  await tooltip.updateComplete;
  expect(panel.style.left).toBe('190px');
  tooltip.anchor = null;
  tooltip.target = '[invalid';
  await tooltip.updateComplete;
  expect(tooltip.open).toBe(false);
  expect(tooltip.show()).toBe(false);
  expect(anchor.getAttribute('aria-describedby')).toBe('existing');
});

test('TOOL-A01-F11 cancellable before and completion hooks carry cause and target in order', async () => {
  const { tooltip, button } = await add({ trigger: 'manual' });
  const events: [string, WarTooltipVisibilityDetail][] = [];
  for (const name of [
    'war-before-show',
    'war-show',
    'war-before-hide',
    'war-hide',
  ]) {
    tooltip.addEventListener(name, (event) => {
      events.push([
        name,
        (event as CustomEvent<WarTooltipVisibilityDetail>).detail,
      ]);
    });
  }
  tooltip.addEventListener(
    'war-before-show',
    (event) => event.preventDefault(),
    { once: true },
  );
  expect(tooltip.show()).toBe(false);
  expect(tooltip.open).toBe(false);
  expect(tooltip.show()).toBe(true);
  await Promise.resolve();
  expect(tooltip.hide()).toBe(true);
  await Promise.resolve();
  expect(events.map(([name]) => name)).toEqual([
    'war-before-show',
    'war-before-show',
    'war-show',
    'war-before-hide',
    'war-hide',
  ]);
  expect(events.map(([, detail]) => detail)).toEqual(
    [true, true, true, false, false].map((open) => ({
      open,
      cause: 'api',
      target: button,
    })),
  );
});

test('TOOL-A01-F12 default touch tap runs the native click once and can be switched off', async () => {
  const { tooltip, button } = await add();
  const actions = vi.fn();
  button.addEventListener('click', actions);
  pointer(button, 'pointerdown', 'touch');
  expect(
    pointer(button, 'click', 'mouse', { cancelable: true, detail: 1 })
      .defaultPrevented,
  ).toBe(false);
  expect(actions).toHaveBeenCalledOnce();
  expect(tooltip.open).toBe(true);
  pointer(document.body, 'pointerdown', 'touch');
  expect(tooltip.open).toBe(false);
  pointer(button, 'pointerdown', 'touch');
  pointer(button, 'pointerdown', 'mouse');
  pointer(button, 'click', 'mouse', { detail: 1 });
  expect(tooltip.open).toBe(false);
  tooltip.touch = 'none';
  pointer(button, 'click', 'touch', { cancelable: true, detail: 1 });
  expect(actions).toHaveBeenCalledTimes(3);
  expect(tooltip.open).toBe(false);
});

test('focus-visible-only uses the focused descendant of a wrapped trigger', async () => {
  const tooltip = new WarTooltip();
  tooltip.trigger = 'focus';
  tooltip.focusVisibleOnly = true;
  tooltip.content = 'Nested action';
  const wrapper = document.createElement('span');
  const button = document.createElement('button');
  wrapper.append(button);
  tooltip.append(wrapper);
  document.body.append(tooltip);
  await tooltip.updateComplete;

  vi.spyOn(wrapper, 'matches').mockReturnValue(false);
  vi.spyOn(button, 'matches').mockReturnValue(true);
  button.dispatchEvent(
    new FocusEvent('focusin', { bubbles: true, composed: true }),
  );
  expect(tooltip.open).toBe(true);
  button.dispatchEvent(
    new FocusEvent('focusout', { bubbles: true, composed: true }),
  );
  expect(tooltip.open).toBe(false);
});

test('dismiss-on-scroll observes intermediate shadow roots in the anchor path', async () => {
  const outer = document.createElement('div');
  document.body.append(outer);
  const outerRoot = outer.attachShadow({ mode: 'open' });
  const scroller = document.createElement('div');
  const inner = document.createElement('div');
  scroller.append(inner);
  outerRoot.append(scroller);
  const innerRoot = inner.attachShadow({ mode: 'open' });
  const stage = document.createElement('div');
  innerRoot.append(stage);
  const { tooltip } = await add(
    { trigger: 'manual', dismissOn: 'scroll' },
    stage,
  );

  expect(tooltip.show()).toBe(true);
  scroller.dispatchEvent(new Event('scroll', { composed: false }));
  expect(tooltip.open).toBe(false);
});
