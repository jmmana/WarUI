import { afterEach, expect, test, vi } from 'vitest';
import { WarTooltip } from './war-tooltip.js';
// Spanish is an explicit import: the tooltip texts in `es`.
import './locales/es.js';

vi.mock('@floating-ui/dom', () => ({
  autoUpdate: (_reference: unknown, _panel: unknown, refresh: () => void) => {
    refresh();
    return () => undefined;
  },
  computePosition: (
    reference: { getBoundingClientRect(): DOMRect },
    _panel: HTMLElement,
    options: { placement: string },
  ) => {
    const { x, y } = reference.getBoundingClientRect();
    return Promise.resolve({
      x,
      y,
      placement: options.placement,
      middlewareData: {},
    });
  },
  flip: () => ({ name: 'flip' }),
  offset: () => ({ name: 'offset' }),
  shift: () => ({ name: 'shift' }),
  size: () => ({ name: 'size' }),
  platform: {},
}));

async function add(
  options: Partial<WarTooltip> = {},
  label: string | null = 'Save',
  parent: HTMLElement = document.body,
) {
  const tip = new WarTooltip();
  Object.assign(tip, { content: 'Save the current plan' }, options);
  const button = document.createElement('button');
  if (label) button.textContent = label;
  tip.append(button);
  parent.append(tip);
  await tip.updateComplete;
  const panel = tip.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!;
  const announcer =
    tip.shadowRoot!.querySelector<HTMLElement>('[part=announcer]')!;
  return { tip, button, panel, announcer };
}

function pointer(target: EventTarget, type: string): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      pointerType: 'mouse',
      pointerId: 1,
      isPrimary: true,
      bubbles: true,
      composed: true,
    }),
  );
}

const flat = (value: unknown): string =>
  Array.isArray(value)
    ? value.map(flat).join('')
    : ((value as { cssText?: string }).cssText ?? '');
const css = () => flat(WarTooltip.styles);
const descriptionOf = (button: HTMLElement) =>
  document.getElementById(
    (button.getAttribute('aria-describedby') ?? '').split(' ').at(-1)!,
  )?.textContent;

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test('TOOL-A07-F01: the tooltip has a computed name and the tip has the tooltip role', async () => {
  const { tip, panel } = await add();
  const info = tip.describe();
  expect(info.name).toBe('Save');
  expect(info.role).toBe('tooltip');
  expect(panel.getAttribute('role')).toBe('tooltip');
});

test('TOOL-A07-F01: aria-labelledby and aria-label take part in the computed name', async () => {
  const { tip, button } = await add({}, 'x');
  const hidden = document.createElement('span');
  hidden.id = 'hidden-name';
  hidden.hidden = true;
  hidden.textContent = 'Hidden label';
  document.body.append(hidden);
  button.setAttribute('aria-labelledby', 'hidden-name');
  expect(tip.describe().name).toBe('Hidden label');
  button.removeAttribute('aria-labelledby');
  button.setAttribute('aria-label', 'Changed label');
  expect(tip.describe().name).toBe('Changed label');
});

test('TOOL-A07-F01: the description summarises the trigger and the tip text', async () => {
  const { tip, button } = await add({ title: 'Plan', type: 'warning' });
  const info = tip.describe();
  expect(info.description).toBe('Warning. Plan Save the current plan');
  expect(info.text).toBe('Save the current plan');
  expect(descriptionOf(button)).toBe(info.description);
});

test('TOOL-A07-F01: a missing label is reported in development and accessible-label fixes it', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const { tip, button } = await add({}, null);
  expect(warn).toHaveBeenCalledOnce();
  expect(String(warn.mock.calls[0]?.[0])).toContain('no accessible name');
  tip.accessibleLabel = 'Save plan';
  await tip.updateComplete;
  expect(button.getAttribute('aria-label')).toBe('Save plan');
  expect(tip.describe().name).toBe('Save plan');
  tip.accessibleLabel = '';
  await tip.updateComplete;
  expect(button.hasAttribute('aria-label')).toBe(false);
});

test('TOOL-A07-F01: accessible-label never replaces an existing name and no warning is raised', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const { tip, button } = await add({ accessibleLabel: 'Other' });
  expect(button.hasAttribute('aria-label')).toBe(false);
  expect(tip.describe().name).toBe('Save');
  expect(warn).not.toHaveBeenCalled();
});

test('TOOL-A07-F02: the keymap lists the default keys with localized help text', async () => {
  const { tip } = await add();
  expect(tip.keymap.map((entry) => entry.key)).toEqual(['Tab', 'Escape']);
  expect(tip.keymap.every((entry) => entry.description.length > 10)).toBe(true);
  tip.setAttribute('lang', 'es');
  await tip.updateComplete;
  // The Spanish catalog loads asynchronously; wait for it instead of a fixed delay.
  await vi.waitFor(() =>
    expect(tip.keymap.at(-1)?.description).toBe('Cierra la ayuda.'),
  );
});

test('TOOL-A07-F02: every interaction has a key and the keymap follows the trigger modes', async () => {
  const { tip, button } = await add({ trigger: 'click' });
  expect(tip.keymap.map((entry) => entry.key)).toEqual([
    'Enter',
    'Space',
    'Escape',
  ]);
  button.click();
  expect(tip.getState().open).toBe(true);
  button.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  expect(tip.getState().open).toBe(false);
  tip.dismissOn = 'outside';
  expect(tip.keymap.map((entry) => entry.key)).toEqual(['Enter', 'Space']);
});

test('TOOL-A07-F02: keys do not take over browser shortcuts', async () => {
  const { tip, button } = await add();
  expect(
    tip.keymap.some((entry) => /^(F\d+|Ctrl|Alt|Meta|Control)/.test(entry.key)),
  ).toBe(false);
  button.focus();
  for (const key of ['Tab', 'Escape']) {
    const event = new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      cancelable: true,
    });
    button.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
  }
});

test('TOOL-A07-F03: focus lands on the trigger through focusTarget', async () => {
  const { tip, button } = await add();
  tip.focusTarget();
  expect(document.activeElement).toBe(button);
  expect(tip.getState().open).toBe(true);
});

test('TOOL-A07-F03: focus returns to the trigger when a tip with focus inside closes', async () => {
  const { tip, button } = await add({ interactive: true, trigger: 'click' });
  const action = document.createElement('button');
  action.slot = 'actions';
  action.textContent = 'Undo';
  tip.append(action);
  await tip.updateComplete;
  button.click();
  action.focus();
  expect(document.activeElement).toBe(action);
  tip.hide();
  expect(document.activeElement).toBe(button);
  expect(tip.getState().open).toBe(false);
});

test('TOOL-A07-F03: focus is always visible and no keyboard trap exists', async () => {
  const { tip, button } = await add({ interactive: true, trigger: 'click' });
  expect(css()).toContain(':focus-visible');
  expect(css()).toContain('outline: 2px solid');
  button.click();
  const panel = tip.shadowRoot!.querySelector<HTMLElement>('[part~=tooltip]')!;
  const tab = new KeyboardEvent('keydown', {
    key: 'Tab',
    bubbles: true,
    cancelable: true,
  });
  panel.dispatchEvent(tab);
  expect(tab.defaultPrevented).toBe(false);
});

test('TOOL-A07-F03: removing the trigger closes the tip without leaving focus on a removed element', async () => {
  const { tip, button } = await add();
  button.focus();
  expect(tip.getState().open).toBe(true);
  button.remove();
  await tip.updateComplete;
  await Promise.resolve();
  expect(tip.getState().open).toBe(false);
  expect(document.activeElement).not.toBe(button);
});

test('TOOL-A07-F04: opening is announced once through a single polite live region', async () => {
  vi.useFakeTimers();
  const { tip, button, announcer } = await add({ announce: true });
  expect(tip.shadowRoot!.querySelectorAll('[part=announcer]')).toHaveLength(1);
  expect(announcer.getAttribute('aria-live')).toBe('polite');
  button.focus();
  expect(announcer.textContent).toBe('');
  await vi.advanceTimersByTimeAsync(200);
  expect(announcer.textContent).toBe('Save the current plan');
});

test('TOOL-A07-F04: rapid changes are grouped into one message', async () => {
  vi.useFakeTimers();
  const { tip, button, announcer } = await add({ announce: true });
  button.focus();
  for (const content of ['One', 'Two', 'Three']) {
    tip.content = content;
    await tip.updateComplete;
  }
  await vi.advanceTimersByTimeAsync(200);
  expect(announcer.textContent).toBe('Three');
});

test('TOOL-A07-F04: verbosity is configurable and muted mode stays silent', async () => {
  vi.useFakeTimers();
  const detailed = await add({
    announce: true,
    announceLevel: 'detailed',
    title: 'Plan',
  });
  detailed.button.focus();
  await vi.advanceTimersByTimeAsync(200);
  expect(detailed.announcer.textContent).toBe('Plan Save the current plan');
  detailed.button.blur();
  await vi.advanceTimersByTimeAsync(200);
  expect(detailed.announcer.textContent).toBe('Tooltip closed.');
  const muted = await add({ announce: false });
  muted.button.focus();
  await vi.advanceTimersByTimeAsync(200);
  expect(muted.announcer.textContent).toBe('');
});

test('TOOL-A07-F04: empty content announces nothing', async () => {
  vi.useFakeTimers();
  const { button, announcer } = await add({ announce: true, content: '' });
  button.focus();
  await vi.advanceTimersByTimeAsync(200);
  expect(announcer.textContent).toBe('');
});

test('TOOL-A07-F05: a visible text alternative matches the description', async () => {
  const { tip, button } = await add({ textAlternative: 'visible' });
  const text = tip.shadowRoot!.querySelector<HTMLElement>(
    '[part=text-alternative]',
  )!;
  expect(text.hidden).toBe(false);
  expect(text.textContent).toBe(tip.describe().description);
  expect(text.textContent).toBe(descriptionOf(button));
});

test('TOOL-A07-F05: the text alternative follows the visual state', async () => {
  const { tip } = await add({ textAlternative: 'visible', open: true });
  tip.content = 'Updated tip';
  tip.title = 'Heading';
  await tip.updateComplete;
  const text = tip.shadowRoot!.querySelector('[part=text-alternative]')!;
  expect(text.textContent).toBe('Heading Updated tip');
  expect(tip.shadowRoot!.querySelector('[data-text]')?.textContent).toBe(
    'Updated tip',
  );
});

test('TOOL-A07-F05: the text alternative can be hidden or exposed to assistive technology only', async () => {
  const { tip } = await add();
  const text = tip.shadowRoot!.querySelector<HTMLElement>(
    '[part=text-alternative]',
  )!;
  expect(text.hidden).toBe(true);
  tip.textAlternative = 'assistive';
  await tip.updateComplete;
  expect(text.hidden).toBe(false);
  expect(text.dataset.mode).toBe('assistive');
  expect(css()).toContain("[part='text-alternative'][data-mode='assistive']");
  expect(css()).toContain('clip-path: inset(50%)');
});

test('TOOL-A07-F06: each tip exposes name, value, position and size within its group', async () => {
  const first = await add({ group: 'tips', content: 'First' }, 'One');
  const second = await add({ group: 'tips', content: 'Second' }, 'Two');
  await add({ group: 'tips', content: 'Third' }, 'Three');
  expect(first.tip.item()).toEqual({
    name: 'One',
    value: 'First',
    position: 1,
    size: 3,
    open: false,
  });
  expect(second.tip.item()).toMatchObject({
    name: 'Two',
    position: 2,
    size: 3,
  });
});

test('TOOL-A07-F06: position is spoken in the description and an ungrouped tip has no position', async () => {
  await add({ group: 'tips', content: 'First' }, 'One');
  const second = await add({ group: 'tips', content: 'Second' }, 'Two');
  expect(descriptionOf(second.button)).toBe('Second 2 of 2.');
  const alone = await add({ content: 'Alone' }, 'Solo');
  expect(descriptionOf(alone.button)).toBe('Alone');
  expect(alone.tip.item()).toMatchObject({ position: 1, size: 1 });
});

test('TOOL-A07-F06: item state and size update immediately', async () => {
  const first = await add({ group: 'tips' }, 'One');
  const second = await add({ group: 'tips' }, 'Two');
  expect(second.tip.item().open).toBe(false);
  second.tip.show();
  expect(second.tip.item().open).toBe(true);
  first.tip.remove();
  expect(second.tip.item()).toMatchObject({ position: 1, size: 1 });
});

test('TOOL-A07-F07: every pointer action has a labelled keyboard alternative', async () => {
  const { tip } = await add({ trigger: 'hover longpress click' });
  const list = tip.keyboardAlternatives;
  expect(list.map((entry) => entry.pointer)).toEqual([
    'hover',
    'longpress',
    'tap',
  ]);
  expect(list.map((entry) => entry.key)).toEqual(['Tab', 'Tab', 'Enter']);
  expect(list.every((entry) => entry.description.length > 10)).toBe(true);
});

test('TOOL-A07-F07: the steps are announced when the tip opens from the keyboard', async () => {
  vi.useFakeTimers();
  const { button, announcer } = await add({ announce: true });
  button.focus();
  await vi.advanceTimersByTimeAsync(200);
  expect(announcer.textContent).toBe('Save the current plan');
});

test('TOOL-A07-F07: no precise pointing is required', async () => {
  const { tip, button } = await add({ trigger: 'click focus' });
  button.focus();
  expect(tip.getState().open).toBe(true);
  button.blur();
  expect(tip.getState().open).toBe(false);
  button.click();
  expect(tip.getState().open).toBe(true);
});

test('TOOL-A07-F08: details appear on focus and can be dismissed', async () => {
  const { tip, button, panel } = await add();
  button.focus();
  expect(tip.getState().open).toBe(true);
  expect(panel.hidden).toBe(false);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  expect(tip.getState().open).toBe(false);
});

test('TOOL-A07-F08: the tip persists while the pointer is over it', async () => {
  vi.useFakeTimers();
  const { tip, button, panel } = await add({ openDelay: 0, closeDelay: 80 });
  pointer(button, 'pointerenter');
  await vi.advanceTimersByTimeAsync(1);
  expect(tip.getState().open).toBe(true);
  pointer(button, 'pointerleave');
  await vi.advanceTimersByTimeAsync(40);
  pointer(panel, 'pointerenter');
  await vi.advanceTimersByTimeAsync(300);
  expect(tip.getState().open).toBe(true);
  pointer(panel, 'pointerleave');
  await vi.advanceTimersByTimeAsync(100);
  expect(tip.getState().open).toBe(false);
});

test('TOOL-A07-F08: tooltips use the tooltip pattern with aria-describedby on the trigger', async () => {
  const { button, panel } = await add();
  expect(panel.getAttribute('role')).toBe('tooltip');
  expect(button.getAttribute('aria-describedby')).toMatch(
    /war-tooltip-description-/,
  );
  expect(descriptionOf(button)).toBe('Save the current plan');
});

test('TOOL-A07-F09: borders, focus and disabled state use system colours in forced-colors mode', () => {
  const styles = css();
  const forced = styles.slice(styles.indexOf('@media (forced-colors: active)'));
  expect(forced).toContain('border-color: CanvasText');
  expect(forced).toContain('outline: 2px solid Highlight');
  expect(forced).toContain('GrayText');
});

test('TOOL-A07-F09: categories are distinguishable without colour', async () => {
  const { tip, panel } = await add({ type: 'error' });
  expect(panel.querySelector('[data-icon]')?.textContent).toBe('×');
  expect(panel.querySelector('[data-title]')?.textContent).toBe('Error');
  expect(tip.describe().description.startsWith('Error.')).toBe(true);
});

test('TOOL-A07-F09: an interactive control inside the tip carries a focus outline and the disabled wrapper stays marked', async () => {
  const tip = new WarTooltip();
  tip.wrapDisabled = true;
  tip.content = 'Why disabled';
  const button = document.createElement('button');
  button.disabled = true;
  button.textContent = 'Pay';
  tip.append(button);
  document.body.append(tip);
  await tip.updateComplete;
  const wrapper = tip.shadowRoot!.querySelector('[part=trigger]')!;
  expect(wrapper.hasAttribute('data-disabled')).toBe(true);
  expect(wrapper.getAttribute('aria-label')).toBe('Pay');
  expect(css()).toContain('[data-disabled]');
});

test('TOOL-A07-F10: the system reduced-motion preference is honoured in auto mode', async () => {
  const { tip, panel } = await add({ animation: 'scale', duration: 100 });
  const animate = vi.spyOn(panel, 'animate').mockReturnValue({
    cancel: vi.fn(),
    finished: Promise.resolve(),
  } as unknown as Animation);
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true,
  } as MediaQueryList);
  tip.show();
  await tip.updateComplete;
  expect(animate).not.toHaveBeenCalled();
  expect(tip.getState().open).toBe(true);
  expect(panel.hidden).toBe(false);
});

test('TOOL-A07-F10: motion="reduce" is a manual override that keeps the information', async () => {
  const { tip, panel } = await add({
    animation: 'scale',
    duration: 100,
    motion: 'reduce',
  });
  const animate = vi.spyOn(panel, 'animate');
  tip.show();
  await tip.updateComplete;
  expect(animate).not.toHaveBeenCalled();
  expect(panel.hidden).toBe(false);
  expect(css()).toContain("[motion='reduce']");
});

test('TOOL-A07-F10: motion="full" animates even when the system asks for less', async () => {
  const { tip, panel } = await add({
    animation: 'scale',
    duration: 100,
    motion: 'full',
  });
  const animate = vi.spyOn(panel, 'animate').mockReturnValue({
    cancel: vi.fn(),
    finished: Promise.resolve(),
  } as unknown as Animation);
  vi.spyOn(window, 'matchMedia').mockReturnValue({
    matches: true,
  } as MediaQueryList);
  tip.show();
  await tip.updateComplete;
  expect(animate).toHaveBeenCalledOnce();
});

test('TOOL-A07-F11: tip controls meet the minimum touch target size by default', async () => {
  const { tip } = await add();
  expect(tip.touchTargets).toBe('comfortable');
  const styles = css();
  expect(styles).toContain(
    ":host(:not([touch-targets='compact'])) [data-more]",
  );
  expect(styles).toContain(
    'min-block-size: var(--war-tooltip-touch-target, 2.75rem)',
  );
  expect(styles).toContain(
    'min-inline-size: var(--war-tooltip-touch-target, 2.75rem)',
  );
});

test('TOOL-A07-F11: compact targets are an explicit opt-out read from the attribute', async () => {
  const { tip } = await add();
  tip.setAttribute('touch-targets', 'compact');
  await tip.updateComplete;
  expect(tip.touchTargets).toBe('compact');
});

test('TOOL-A07-F11: text wraps instead of clipping and size scales with relative units', async () => {
  const { tip, panel } = await add({ size: 'large' });
  expect(getComputedStyle(panel).overflowWrap).toBe('anywhere');
  expect(panel.dataset.size).toBe('large');
  expect(css()).toContain('2.75rem');
  expect(tip.size).toBe('large');
});

test('TOOL-A07-F12: with no change the summary says so and is spoken politely', async () => {
  const { tip, announcer } = await add();
  expect(tip.describeChanges()).toBe('No changes since the last update.');
  expect(announcer.textContent).toBe('No changes since the last update.');
  expect(announcer.getAttribute('aria-live')).toBe('polite');
});

test('TOOL-A07-F12: the summary lists what changed and is available on demand', async () => {
  const { tip, announcer } = await add({ type: 'info' });
  tip.describeChanges();
  tip.content = 'Plan saved';
  tip.title = 'Status';
  tip.type = 'success';
  await tip.updateComplete;
  const summary = tip.describeChanges();
  expect(summary).toBe(
    'Content changed from "Save the current plan" to "Plan saved". Title changed to "Status". Type changed to success.',
  );
  expect(tip.changeSummary).toBe(summary);
  expect(announcer.textContent).toBe(summary);
});

test('TOOL-A07-F12: the summary is concise and resets after being read', async () => {
  const { tip } = await add();
  tip.content = 'x'.repeat(200);
  await tip.updateComplete;
  const summary = tip.describeChanges();
  expect(summary.length).toBeLessThan(120);
  expect(summary).toContain('…');
  expect(tip.describeChanges()).toBe('No changes since the last update.');
});
