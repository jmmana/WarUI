import { afterEach, expect, test, vi } from 'vitest';
import { WarCollapse } from './war-collapse.js';

async function mount(init: Partial<WarCollapse> = {}) {
  const element = Object.assign(new WarCollapse(), { duration: 0 }, init);
  element.textContent = 'Panel content';
  document.body.append(element);
  await element.updateComplete;
  return {
    element,
    panel: element.shadowRoot?.querySelector<HTMLElement>('[part=panel]'),
    button: element.triggerButton,
  };
}

afterEach(() => {
  document.body.replaceChildren();
  history.replaceState(null, '', '/');
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test('COLL-A01-F01 toggles through native activation and ignores invalid requests', async () => {
  const { element, panel, button } = await mount();
  expect(button?.getAttribute('aria-expanded')).toBe('false');
  expect(button?.getAttribute('aria-controls')).toBe(panel?.id);
  button?.click();
  await element.updateComplete;
  expect(button?.getAttribute('aria-expanded')).toBe('true');
  expect(panel?.hidden).toBe(false);
  expect(await element.toggle('invalid' as unknown as boolean)).toBe(false);
  element.disabled = true;
  await element.updateComplete;
  expect(button?.disabled).toBe(true);
  expect(await element.toggle(false)).toBe(false);
});

test('COLL-A01-F02 requests controlled changes without silently accepting them', async () => {
  const { element } = await mount({ controlled: true });
  const requested = vi.fn();
  element.addEventListener('war-toggle-request', requested);
  expect(await element.toggle(true)).toBe(false);
  expect(element.open).toBe(false);
  expect(requested).toHaveBeenCalledTimes(1);
  element.addEventListener('war-toggle-request', (event) => {
    element.open = event.detail.open;
  });
  expect(await element.toggle(true)).toBe(true);
  expect(element.open).toBe(true);
  expect(requested).toHaveBeenCalledTimes(2);
});

test('COLL-A01-F03 respects reduced motion and safely completes the change', async () => {
  const { element, panel } = await mount({ duration: 200, easing: 'invalid' });
  const media = window.matchMedia('(prefers-reduced-motion: reduce)');
  Object.defineProperty(media, 'matches', { value: true });
  const match = vi.spyOn(window, 'matchMedia').mockReturnValue(media);
  const animate = vi.fn<Element['animate']>();
  if (!panel) throw new Error('Missing panel');
  panel.animate = animate;
  expect(await element.toggle(true)).toBe(true);
  expect(match).toHaveBeenCalledWith('(prefers-reduced-motion: reduce)');
  expect(animate).not.toHaveBeenCalled();
});

test.each(['fade', 'slide', 'scale', 'none'] as const)(
  'COLL-A01-F04 accepts %s and falls back on an invalid preset',
  async (animation) => {
    const { element } = await mount({ animation });
    expect(element.animation).toBe(animation);
    element.setAttribute('animation', 'invalid');
    await element.updateComplete;
    expect(element.animation).toBe('height');
  },
);

test('COLL-A01-F05 composes lazy content only when open and supports loading', async () => {
  const { element, panel } = await mount({
    lazy: true,
    keepMounted: false,
    loading: true,
  });
  expect(panel?.querySelector('slot')).toBeNull();
  expect(await element.toggle(true)).toBe(true);
  expect(panel?.querySelector('[role=status]')?.textContent).toContain(
    'Loading',
  );
  element.loading = false;
  await element.updateComplete;
  expect(panel?.querySelector('slot')).not.toBeNull();
  expect(await element.toggle(false)).toBe(true);
  expect(panel?.querySelector('slot')).toBeNull();
  expect(element.textContent).toBe('Panel content');
});

test('COLL-A01-F06 uses the default, honors explicit state and resets', async () => {
  const { element } = await mount({ defaultOpen: true, open: false });
  expect(element.open).toBe(false);
  expect(await element.reset()).toBe(true);
  expect(element.open).toBe(true);
  Object.assign(element, { open: 'invalid' });
  await element.updateComplete;
  expect(element.open).toBe(true);
});

test('COLL-A01-F07 cancels before mutation and reports an ordered completed change', async () => {
  const { element, panel } = await mount();
  const order: string[] = [];
  const cancel = (event: Event) => {
    order.push('before');
    event.preventDefault();
  };
  element.addEventListener('war-before-toggle', cancel, { once: true });
  expect(await element.toggle(true)).toBe(false);
  expect(panel?.hidden).toBe(true);
  element.addEventListener('war-before-toggle', () => order.push('before'));
  element.addEventListener('war-toggle', (event) => {
    expect(event.detail).toEqual({
      previous: false,
      open: true,
      source: 'method',
    });
    order.push('after');
  });
  expect(await element.toggle(true)).toBe(true);
  expect(order).toEqual(['before', 'before', 'after']);
});

test('COLL-A01-F08 show and hide resolve after the change, also before mount and on rapid calls', async () => {
  const early = new WarCollapse();
  early.duration = 0;
  expect(await early.show()).toBe(true);
  expect(early.open).toBe(true);
  expect(await early.hide()).toBe(true);
  expect(early.open).toBe(false);
  const { element, panel } = await mount();
  expect(await element.show()).toBe(true);
  expect(panel?.hidden).toBe(false);
  expect(await element.show()).toBe(false);
  const [a, b] = [element.hide(), element.hide()];
  expect(await a).toBe(true);
  expect(await b).toBe(false);
  expect(element.open).toBe(false);
  element.disabled = true;
  expect(await element.show()).toBe(false);
  element.disabled = false;
  const pending = element.show();
  element.remove();
  expect(typeof (await pending)).toBe('boolean');
});

test('COLL-A01-F09 uses pointer delays for mouse and retains touch activation', async () => {
  vi.useFakeTimers();
  const { element, button } = await mount({
    trigger: 'hover',
    enterDelay: 10,
    leaveDelay: 10,
  });
  element.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'touch' }),
  );
  await vi.advanceTimersByTimeAsync(10);
  expect(element.open).toBe(false);
  element.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'mouse' }),
  );
  await vi.advanceTimersByTimeAsync(10);
  expect(element.open).toBe(true);
  element.dispatchEvent(
    new PointerEvent('pointerleave', { pointerType: 'mouse' }),
  );
  await vi.advanceTimersByTimeAsync(10);
  expect(element.open).toBe(false);
  button?.click();
  await element.updateComplete;
  expect(element.open).toBe(true);
});

test('COLL-A01-F10 opens on focus or matching hash only when enabled', async () => {
  const { element, button } = await mount({
    openOnHash: true,
    openOnFocus: true,
  });
  element.id = 'details';
  history.replaceState(null, '', '#unknown');
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  expect(element.open).toBe(false);
  history.replaceState(null, '', '#details');
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  await element.updateComplete;
  expect(element.open).toBe(true);
  expect(await element.toggle(false)).toBe(true);
  button?.dispatchEvent(
    new FocusEvent('focusin', { bubbles: true, composed: true }),
  );
  await element.updateComplete;
  expect(element.open).toBe(true);
});

test('COLL-A01-F11 closes on outside pointer activation and ignores a drag out', async () => {
  const { element } = await mount({ closeOnOutside: true, defaultOpen: true });
  const pointer = (name: string) =>
    new PointerEvent(name, { pointerId: 1, bubbles: true, composed: true });
  element.dispatchEvent(pointer('pointerdown'));
  document.body.dispatchEvent(pointer('pointerup'));
  expect(element.open).toBe(true);
  document.body.dispatchEvent(pointer('pointerdown'));
  document.body.dispatchEvent(pointer('pointerup'));
  await element.updateComplete;
  expect(element.open).toBe(false);
});

test('COLL-A01-F12 leaves open content in natural flow for dynamic updates', async () => {
  const { element, panel } = await mount({
    autoHeight: true,
    defaultOpen: true,
  });
  const slot = panel?.querySelector('slot');
  const extra = document.createElement('p');
  extra.textContent = 'More content';
  element.append(extra);
  expect(slot?.assignedElements()).toContain(extra);
  expect(panel?.style.height).toBe('');
  expect(panel?.hidden).toBe(false);
});

test('COLL-A02-F01 reflects title and supporting text with an accessible description', async () => {
  const { element, button } = await mount({
    header: 'Invoices',
    subtitle: 'Last 30 days',
  });
  expect(element.shadowRoot?.querySelector('[part=title]')?.textContent).toBe(
    'Invoices',
  );
  expect(button?.getAttribute('aria-describedby')).toContain('subtitle');
  element.header = '';
  await element.updateComplete;
  expect(button?.getAttribute('aria-label')).toBe('Details');
});

test('COLL-A02-F02 positions decorative icons by logical order', async () => {
  const { element, button } = await mount({
    icon: 'chevron',
    iconPosition: 'start',
    dir: 'rtl',
  });
  expect(button?.firstElementChild?.getAttribute('part')).toBe('icon');
  expect(button?.firstElementChild?.getAttribute('aria-hidden')).toBe('true');
  element.iconPosition = 'end';
  await element.updateComplete;
  expect(button?.lastElementChild?.getAttribute('part')).toBe('icon');
});

test.each([
  ['COLL-A02-F03', 'header'],
  ['COLL-A02-F04', 'actions'],
] as const)(
  '%s keeps slotted %s controls independent',
  async (_id, slotName) => {
    const { element } = await mount();
    const control = document.createElement('button');
    control.slot = slotName;
    element.append(control);
    expect(
      element.shadowRoot
        ?.querySelector<HTMLSlotElement>(`slot[name=${slotName}]`)
        ?.assignedElements(),
    ).toEqual([control]);
    control.click();
    await element.updateComplete;
    expect(element.open).toBe(false);
  },
);

test('COLL-A02-F05 keeps open content visible while disabled and explains why', async () => {
  const { element, button, panel } = await mount({
    open: true,
    disabled: true,
    disabledReason: 'Restricted',
  });
  expect(panel?.hidden).toBe(false);
  expect(button?.disabled).toBe(true);
  expect(button?.getAttribute('aria-describedby')).toContain('disabled-reason');
  expect(
    element.shadowRoot?.querySelector('#disabled-reason')?.textContent,
  ).toBe('Restricted');
  expect(await element.toggle(false)).toBe(false);
});

test('COLL-A02-F06 exposes textual status and omits invalid status', async () => {
  const { element, button } = await mount({ status: 'Completed' });
  expect(button?.getAttribute('aria-describedby')).toContain('status');
  expect(element.shadowRoot?.querySelector('[part=status]')?.textContent).toBe(
    'Completed',
  );
  Object.assign(element, { status: null });
  await element.updateComplete;
  expect(element.shadowRoot?.querySelector('[part=status]')).toBeNull();
});

test('COLL-A02-F07 validates the sticky-header offset', async () => {
  const { element } = await mount({ stickyHeader: true, stickyOffset: -8 });
  expect(element.hasAttribute('sticky-header')).toBe(true);
  expect(
    element.shadowRoot?.querySelector('[part=header]')?.getAttribute('style'),
  ).toContain('0px');
});

test('COLL-A02-F08 exposes the chosen heading level and defaults on malformed levels', async () => {
  const { element } = await mount({ headingLevel: 4 });
  const heading = element.shadowRoot?.querySelector('[role=heading]');
  expect(heading?.getAttribute('aria-level')).toBe('4');
  element.headingLevel = 99;
  await element.updateComplete;
  expect(heading?.getAttribute('aria-level')).toBe('3');
});

test('COLL-A02-F09 selects a decorative icon for each state', async () => {
  const { element } = await mount({
    openIcon: 'Expanded',
    closeIcon: 'Closed',
    loadingIcon: 'Waiting',
  });
  expect(
    element.shadowRoot?.querySelector('slot[name=close-icon]')?.textContent,
  ).toContain('Closed');
  expect(await element.toggle(true)).toBe(true);
  expect(
    element.shadowRoot?.querySelector('slot[name=open-icon]')?.textContent,
  ).toContain('Expanded');
  element.loading = true;
  await element.updateComplete;
  expect(
    element.shadowRoot?.querySelector('slot[name=loading-icon]')?.textContent,
  ).toContain('Waiting');
});

test('COLL-A02-F10 leaves the native trigger operable with an icon-only area', async () => {
  const { element, button } = await mount({
    triggerArea: 'icon',
    header: 'More',
  });
  element.shadowRoot?.querySelector<HTMLElement>('[part=title]')?.click();
  await element.updateComplete;
  expect(element.open).toBe(false);
  expect(button?.getAttribute('aria-label')).toBe('More');
  button?.click();
  await element.updateComplete;
  expect(element.open).toBe(true);
});

test('COLL-A02-F11 renders named progress and clamps it into range', async () => {
  const { element } = await mount({
    progress: 900,
    progressLabel: 'Checklist',
  });
  const progress = element.shadowRoot?.querySelector('progress');
  expect(progress?.value).toBe(100);
  expect(progress?.getAttribute('aria-label')).toBe('Checklist');
});

test('COLL-A02-F12 shows a delayed keyboard hint and dismisses it with Escape', async () => {
  vi.useFakeTimers();
  const { element, button } = await mount({
    open: true,
    headerTooltip: true,
    tooltipDelay: 50,
    hint: 'More context',
  });
  const tooltip =
    element.shadowRoot?.querySelector<HTMLElement>('[role=tooltip]');
  button?.dispatchEvent(new FocusEvent('focus'));
  expect(tooltip?.hidden).toBe(true);
  await vi.advanceTimersByTimeAsync(50);
  await element.updateComplete;
  expect(tooltip?.hidden).toBe(false);
  button?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'Escape',
      bubbles: true,
      composed: true,
    }),
  );
  await element.updateComplete;
  expect(tooltip?.hidden).toBe(true);
  expect(button?.getAttribute('aria-describedby')).toContain('hint');
  expect(element.open).toBe(true);
});

test('uses a single tooltip and prefers explicit details to the header hint', async () => {
  const { element, button } = await mount({
    tooltip: 'Explicit details',
    hint: 'Header hint',
  });
  element.setAttribute('header-tooltip', '');
  button?.dispatchEvent(new FocusEvent('focus'));
  await element.updateComplete;

  const tooltips =
    element.shadowRoot?.querySelectorAll<HTMLElement>('[role=tooltip]');
  expect(tooltips).toHaveLength(1);
  expect(tooltips?.[0]?.textContent?.trim()).toBe('Explicit details');
  expect(tooltips?.[0]?.hidden).toBe(false);
  expect(button?.getAttribute('aria-describedby')).toBe('description tooltip');
});

const live = (element: WarCollapse) =>
  element.shadowRoot?.querySelector('[part=live]')?.textContent?.trim();
const description = (element: WarCollapse) =>
  element.shadowRoot?.querySelector('#description')?.textContent;
const key = (target: EventTarget, init: KeyboardEventInit) =>
  target.dispatchEvent(
    new KeyboardEvent('keydown', {
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );

test('COLL-A05-F01 names the trigger from label, aria-label or labelledby and describes the state', async () => {
  const { element, button } = await mount({ label: 'Shipping' });
  expect(button?.textContent).toContain('Shipping');
  expect(button?.getAttribute('aria-describedby')).toBe('description');
  expect(description(element)).toBe('');
  expect(button?.getAttribute('aria-expanded')).toBe('false');
  expect(
    element.shadowRoot
      ?.querySelector('[part=panel]')
      ?.getAttribute('aria-labelledby'),
  ).toBe('trigger');
  element.open = true;
  element.label = 'Returns and a very long label '.repeat(5).trim();
  await element.updateComplete;
  expect(description(element)).toBe('');
  expect(button?.getAttribute('aria-expanded')).toBe('true');
  const named = await mount({ label: '', accessibleLabel: 'From aria-label' });
  expect(named.button?.textContent).toContain('From aria-label');
  const title = document.createElement('h2');
  title.id = 'heading';
  title.textContent = 'From heading';
  document.body.append(title);
  const byId = await mount({ label: '', labelledby: 'heading' });
  expect(byId.button?.textContent).toContain('From heading');
});

test('COLL-A05-F01 reports a missing name in development only once and falls back to Details', async () => {
  const { setDevMode } = await import('../../base/dev-warn.js');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  setDevMode(true);
  const { element, button } = await mount({ label: '' });
  element.open = true;
  await element.updateComplete;
  setDevMode(false);
  expect(warn).toHaveBeenCalledTimes(1);
  expect(String(warn.mock.calls[0]?.[0])).toContain('accessible name');
  expect(button?.textContent).toContain('Details');
});

test('COLL-A05-F02 publishes the key map and logs each handled key', async () => {
  expect(
    WarCollapse.keymap.map((entry) => `${entry.key}:${entry.action}`),
  ).toEqual([
    'Enter:toggle',
    'Space:toggle',
    'Escape:dismiss-tooltip',
    'Escape:close',
  ]);
  const { element, button } = await mount({ open: true, keyHelp: true });
  expect(description(element)).toContain('Escape closes it');
  const log: string[] = [];
  element.addEventListener('war-key', (event) =>
    log.push(`${event.detail.key}:${event.detail.action}`),
  );
  key(button as HTMLElement, { key: 'Enter' });
  key(button as HTMLElement, { key: ' ' });
  expect(log).toEqual(['Enter:toggle', 'Space:toggle']);
  key(button as HTMLElement, { key: 'Escape' });
  await element.updateComplete;
  expect(log.at(-1)).toBe('Escape:close');
  expect(element.open).toBe(false);
});

test('COLL-A05-F02 ignores held keys, IME composition and browser shortcuts', async () => {
  const { element, button } = await mount({ open: true });
  const log = vi.fn();
  element.addEventListener('war-key', log);
  const held = new KeyboardEvent('keydown', {
    key: 'Enter',
    repeat: true,
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  button?.dispatchEvent(held);
  expect(held.defaultPrevented).toBe(true);
  key(button as HTMLElement, { key: 'Escape', isComposing: true });
  key(button as HTMLElement, { key: 'Escape', ctrlKey: true });
  key(button as HTMLElement, { key: 'Escape', altKey: true });
  await element.updateComplete;
  expect(log).not.toHaveBeenCalled();
  expect(element.open).toBe(true);
  element.disabled = true;
  await element.updateComplete;
  key(element, { key: 'Escape' });
  expect(element.open).toBe(true);
});

test('COLL-A05-F03 focus() lands on the trigger and closing returns focus there', async () => {
  const { element, button } = await mount({ open: true });
  const inner = document.createElement('button');
  inner.textContent = 'Inside';
  element.append(inner);
  element.focus();
  expect(element.shadowRoot?.activeElement).toBe(button);
  inner.focus();
  expect(document.activeElement).toBe(inner);
  key(inner, { key: 'Escape' });
  await element.updateComplete;
  expect(element.open).toBe(false);
  expect(element.shadowRoot?.activeElement).toBe(button);
});

test('COLL-A05-F03 keeps a visible focus ring and no keyboard trap', async () => {
  const css = WarCollapse.styles
    .map((style) => String((style as { cssText?: string }).cssText))
    .join('');
  expect(css).toContain('button:focus-visible');
  expect(css).not.toMatch(/outline:\s*none/);
  const { element, button } = await mount({ disabled: true });
  element.focus();
  expect(element.shadowRoot?.activeElement).not.toBe(button);
  expect(button?.tabIndex).not.toBe(-1);
  expect(element.hasAttribute('tabindex')).toBe(false);
});

test('COLL-A05-F04 announces changes in one polite live region and groups bursts', async () => {
  vi.useFakeTimers();
  const { element } = await mount({ label: 'Shipping' });
  const regions = element.shadowRoot?.querySelectorAll('[aria-live]');
  expect(regions?.length).toBe(1);
  expect(regions?.[0]?.getAttribute('aria-live')).toBe('polite');
  element.open = true;
  await element.updateComplete;
  element.open = false;
  await element.updateComplete;
  element.open = true;
  await element.updateComplete;
  expect(live(element)).toBe('');
  vi.advanceTimersByTime(120);
  await element.updateComplete;
  expect(live(element)).toBe('Shipping expanded');
});

test('COLL-A05-F04 honours the verbosity level and muted mode', async () => {
  vi.useFakeTimers();
  const { element } = await mount({
    label: 'Shipping',
    announceLevel: 'verbose',
    itemPosition: 2,
    itemCount: 5,
  });
  element.open = true;
  await element.updateComplete;
  vi.advanceTimersByTime(120);
  await element.updateComplete;
  expect(live(element)).toBe(
    'Shipping expanded. 2 of 5. Press Escape to close',
  );
  element.announceLevel = 'off';
  element.open = false;
  element.announce('manual');
  await element.updateComplete;
  vi.advanceTimersByTime(500);
  await element.updateComplete;
  expect(live(element)).toBe(
    'Shipping expanded. 2 of 5. Press Escape to close',
  );
  element.announceLevel = 'bogus' as never;
  await element.updateComplete;
  expect(element.announceLevel).toBe('brief');
});

test('COLL-A05-F05 exposes the panel as text that follows the state and content', async () => {
  const { element, button } = await mount({ label: 'Shipping' });
  expect(element.shadowRoot?.querySelector('[part=alternative]')).toBeNull();
  expect(element.describe()).toBe(
    'Shipping, collapsed. Content: Panel content',
  );
  element.textAlternative = 'visible';
  await element.updateComplete;
  const text = element.shadowRoot?.querySelector('[part=alternative]');
  expect(text?.textContent?.trim()).toBe(element.describe());
  expect(text?.className).toBe('');
  expect(button?.getAttribute('aria-describedby')).toContain('alternative');
  element.textAlternative = 'assistive';
  element.open = true;
  await element.updateComplete;
  expect(
    element.shadowRoot?.querySelector('[part=alternative]')?.className,
  ).toBe('visually-hidden');
  expect(
    element.shadowRoot?.querySelector('[part=alternative]')?.textContent,
  ).toContain('expanded');
});

test('COLL-A05-F05 handles empty, very large and changing content', async () => {
  const { element } = await mount({ label: 'Log', textAlternative: 'visible' });
  element.textContent = '';
  expect(element.describe()).toBe('Log, collapsed. No content');
  element.textContent = 'word '.repeat(500);
  const text = element.describe();
  expect(text.endsWith('…')).toBe(true);
  expect(text.length).toBeLessThan(360);
  element.textContent = 'fresh';
  await new Promise((resolve) => setTimeout(resolve, 0));
  await element.updateComplete;
  expect(
    element.shadowRoot?.querySelector('[part=alternative]')?.textContent,
  ).toContain('fresh');
});

test('COLL-A05-F06 exposes name, position and state for each item', async () => {
  const { element } = await mount({
    label: 'Shipping',
    itemPosition: 2,
    itemCount: 4,
  });
  expect(element.getAttribute('role')).toBe('listitem');
  expect(element.getAttribute('aria-posinset')).toBe('2');
  expect(element.getAttribute('aria-setsize')).toBe('4');
  expect(element.getItemState()).toEqual({
    name: 'Shipping',
    expanded: false,
    disabled: false,
    position: 2,
    size: 4,
  });
  expect(description(element)).toBe('2 of 4');
  element.open = true;
  element.disabled = true;
  await element.updateComplete;
  expect(element.getItemState()).toMatchObject({
    expanded: true,
    disabled: true,
  });
  element.itemCount = 1;
  await element.updateComplete;
  expect(element.getItemState().position).toBeNull();
  expect(element.hasAttribute('role')).toBe(false);
  expect(element.hasAttribute('aria-posinset')).toBe(false);
});

test('COLL-A05-F06 never overrides a role chosen by the host', async () => {
  const element = new WarCollapse();
  element.setAttribute('role', 'group');
  element.itemPosition = 1;
  element.itemCount = 2;
  document.body.append(element);
  await element.updateComplete;
  expect(element.getAttribute('role')).toBe('group');
});

test('COLL-A05-F07 lists a keyboard alternative for every enabled pointer action', async () => {
  const { element } = await mount();
  expect(element.keyboardAlternatives.map((entry) => entry.pointer)).toEqual([
    'click',
  ]);
  element.trigger = 'hover';
  element.closeOnOutside = true;
  element.tooltip = 'More';
  expect(
    element.keyboardAlternatives.map(
      (entry) => `${entry.pointer}=${entry.key}`,
    ),
  ).toEqual([
    'click=Enter / Space',
    'hover=Enter / Space',
    'outside click=Escape',
    'tooltip hover=Tab',
  ]);
  expect(
    element.keyboardAlternatives.every((entry) => entry.description.length > 0),
  ).toBe(true);
});

test('COLL-A05-F07 operates a hover and outside-click panel from the keyboard and announces the step', async () => {
  vi.useFakeTimers();
  const { element, button } = await mount({
    trigger: 'hover',
    closeOnOutside: true,
    label: 'Menu',
  });
  button?.click();
  await element.updateComplete;
  expect(element.open).toBe(true);
  vi.advanceTimersByTime(120);
  await element.updateComplete;
  expect(live(element)).toBe('Menu expanded');
  const sources: string[] = [];
  element.addEventListener('war-before-toggle', (event) =>
    sources.push(event.detail.source),
  );
  key(button as HTMLElement, { key: 'Escape' });
  await element.updateComplete;
  expect(sources).toEqual(['keyboard']);
  expect(element.open).toBe(false);
});

test('COLL-A05-F08 shows details on focus and hover, keeps them while hovered and dismisses with Escape', async () => {
  vi.useFakeTimers();
  const { element, button } = await mount({ tooltip: 'Delivery takes 3 days' });
  const tip = () =>
    element.shadowRoot?.querySelector<HTMLElement>('[part=tooltip]');
  expect(tip()?.getAttribute('role')).toBe('tooltip');
  expect(button?.getAttribute('aria-describedby')).toContain(tip()?.id);
  expect(tip()?.hidden).toBe(true);
  button?.dispatchEvent(new FocusEvent('focus'));
  await element.updateComplete;
  expect(tip()?.hidden).toBe(false);
  key(button as HTMLElement, { key: 'Escape' });
  await element.updateComplete;
  expect(tip()?.hidden).toBe(true);
  button?.dispatchEvent(new FocusEvent('blur'));
  button?.dispatchEvent(new FocusEvent('focus'));
  await element.updateComplete;
  expect(tip()?.hidden).toBe(false);
  button?.dispatchEvent(new FocusEvent('blur'));
  await element.updateComplete;
  button?.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'mouse' }),
  );
  await element.updateComplete;
  expect(tip()?.hidden).toBe(false);
  button?.dispatchEvent(
    new PointerEvent('pointerleave', { pointerType: 'mouse' }),
  );
  vi.advanceTimersByTime(100);
  tip()?.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'mouse' }),
  );
  vi.advanceTimersByTime(500);
  await element.updateComplete;
  expect(tip()?.hidden).toBe(false);
  tip()?.dispatchEvent(
    new PointerEvent('pointerleave', { pointerType: 'mouse' }),
  );
  vi.advanceTimersByTime(200);
  await element.updateComplete;
  expect(tip()?.hidden).toBe(true);
});

test('COLL-A05-F08 respects show-on-focus=false, touch and an empty tooltip', async () => {
  const { element, button } = await mount({
    tooltip: 'Info',
    showOnFocus: false,
  });
  const tip = () =>
    element.shadowRoot?.querySelector<HTMLElement>('[part=tooltip]');
  button?.dispatchEvent(new FocusEvent('focus'));
  await element.updateComplete;
  expect(tip()?.hidden).toBe(true);
  button?.dispatchEvent(
    new PointerEvent('pointerenter', { pointerType: 'touch' }),
  );
  await element.updateComplete;
  expect(tip()?.hidden).toBe(true);
  element.tooltip = '  ';
  await element.updateComplete;
  expect(tip()).toBeNull();
  expect(button?.getAttribute('aria-describedby')).toBe('description');
  key(button as HTMLElement, { key: 'Escape' });
});

test('COLL-A05-F09 draws borders, focus, disabled state and a text marker with system colours', async () => {
  const css = WarCollapse.styles
    .map((style) => String((style as { cssText?: string }).cssText))
    .join('');
  const forced = css.slice(css.indexOf('forced-colors: active'));
  for (const token of ['ButtonText', 'Highlight', 'GrayText', 'CanvasText'])
    expect(forced).toContain(token);
  const { button } = await mount({ open: true });
  expect(button?.textContent).toContain('−');
  expect(button?.dataset.state).toBe('open');
  expect(button?.getAttribute('aria-expanded')).toBe('true');
});

test('COLL-A05-F10 honours the system preference and the manual override', async () => {
  const query = vi.fn(() => ({ matches: true }) as MediaQueryList);
  vi.stubGlobal('matchMedia', query);
  const animate = vi.fn();
  const { element } = await mount({ duration: 200 });
  const panel = element.shadowRoot?.querySelector<HTMLElement>(
    '[part=panel]',
  ) as HTMLElement;
  panel.animate = animate;
  element.open = true;
  await element.updateComplete;
  await element.toggle(false);
  expect(animate).not.toHaveBeenCalled();
  element.motion = 'full';
  await element.updateComplete;
  const finished = Promise.resolve();
  animate.mockReturnValue({ cancel() {}, finished, effect: null });
  element.open = true;
  await element.updateComplete;
  expect(animate).toHaveBeenCalledTimes(1);
  element.motion = 'bogus' as never;
  await element.updateComplete;
  expect(element.motion).toBe('auto');
  vi.unstubAllGlobals();
});

test('COLL-A05-F10 reduce skips motion even when the system allows it', async () => {
  const animate = vi.fn();
  const { element } = await mount({ duration: 200, motion: 'reduce' });
  (element.shadowRoot?.querySelector('[part=panel]') as HTMLElement).animate =
    animate;
  await element.toggle(true);
  expect(animate).not.toHaveBeenCalled();
  expect(element.open).toBe(true);
  expect(
    element.shadowRoot?.querySelector<HTMLElement>('[part=panel]')?.hidden,
  ).toBe(false);
});

test('COLL-A05-F11 reflects size and touch targets and keeps the 44px minimum', async () => {
  const { element } = await mount({ size: 'sm', touchTargets: true });
  expect(element.getAttribute('size')).toBe('sm');
  expect(element.hasAttribute('touch-targets')).toBe(true);
  const css = WarCollapse.styles
    .map((style) => String((style as { cssText?: string }).cssText))
    .join('');
  expect(css).toMatch(
    /\[touch-targets\]\) button[\s\S]*?max\(2\.75rem, 44px\)/,
  );
  expect(css).toContain('pointer: coarse');
  expect(css).toContain('overflow-wrap: anywhere');
  element.size = 'huge' as never;
  await element.updateComplete;
  expect(element.size).toBe('md');
});

test('COLL-A05-F12 summarises changes on demand and announces them politely', async () => {
  vi.useFakeTimers();
  const { element } = await mount({ label: 'Shipping' });
  expect(element.describeChanges()).toBe('No changes since the last summary');
  element.open = true;
  element.textContent = 'Panel content with five more words';
  element.loading = true;
  await element.updateComplete;
  const received = vi.fn();
  element.addEventListener('war-change-summary', received);
  expect(element.describeChanges()).toBe(
    'Shipping: now expanded; loading started; 4 more words',
  );
  expect(element.changeSummary).toBe(
    'Shipping: now expanded; loading started; 4 more words',
  );
  expect(received).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(120);
  await element.updateComplete;
  expect(live(element)).toBe(
    'Shipping: now expanded; loading started; 4 more words. Shipping expanded',
  );
});

test('COLL-A05-F12 reports no change, fewer words and rapid updates concisely', async () => {
  vi.useFakeTimers();
  const { element } = await mount({ label: 'Shipping', open: true });
  element.describeChanges();
  expect(element.describeChanges()).toBe('No changes since the last summary');
  element.textContent = 'Panel';
  element.disabled = true;
  element.label = 'Returns';
  expect(element.describeChanges()).toBe(
    'Returns: renamed to Returns; now disabled; 1 fewer words',
  );
  element.describeChanges();
  element.describeChanges();
  vi.advanceTimersByTime(120);
  await element.updateComplete;
  expect(live(element)).toBe('No changes since the last summary');
});

test('COLL-A04-F01 composes forms and tables without changing their native semantics', async () => {
  const { element, panel } = await mount({ open: true });
  const form = document.createElement('form');
  const table = document.createElement('table');
  element.append(form, table);
  expect(panel?.querySelector('slot')?.assignedElements()).toEqual([
    form,
    table,
  ]);
});

test('COLL-A04-F02 constrains scroll height and clamps invalid inputs', async () => {
  const { element, panel } = await mount({ maxHeight: 140, open: true });
  expect(panel?.style.getPropertyValue('--war-collapse-max-height')).toBe(
    '140px',
  );
  element.maxHeight = -10;
  await element.updateComplete;
  expect(panel?.style.getPropertyValue('--war-collapse-max-height')).toBe(
    '0px',
  );
});

test('COLL-A04-F03 persists user state by key and respects explicit state', async () => {
  const first = await mount({ persistKey: 'test-panel' });
  expect(await first.element.toggle(true)).toBe(true);
  const stored = await mount({ persistKey: 'test-panel' });
  expect(stored.element.open).toBe(true);
  const explicit = await mount({ persistKey: 'test-panel', open: false });
  expect(explicit.element.open).toBe(false);
  localStorage.removeItem('war-collapse:test-panel');
});

test('COLL-A04-F04 synchronizes a panel hash with the selected history strategy', async () => {
  const { element } = await mount({ hashSync: 'replace', id: 'invoice' });
  expect(await element.toggle(true)).toBe(true);
  expect(location.hash).toBe('#invoice');
  expect(await element.toggle(false)).toBe(true);
  window.dispatchEvent(new HashChangeEvent('hashchange'));
  await element.updateComplete;
  expect(element.open).toBe(true);
});

test('COLL-A04-F05 supports both orientations with invalid-value fallback', async () => {
  const { element, button } = await mount({ orientation: 'horizontal' });
  expect(element.getAttribute('orientation')).toBe('horizontal');
  expect(button?.getAttribute('aria-controls')).toBe('panel');
  element.setAttribute('orientation', 'diagonal');
  await element.updateComplete;
  expect(element.orientation).toBe('vertical');
});

test('COLL-A04-F06 keeps a named handle and bounds its minimum size', async () => {
  const { element, button } = await mount({
    orientation: 'horizontal',
    collapsedSize: 2,
  });
  expect(button?.getAttribute('aria-label')).toBe('Details');
  expect(
    element.shadowRoot
      ?.querySelector<HTMLElement>('[part=header]')
      ?.style.getPropertyValue('--war-collapse-collapsed-size'),
  ).toBe('44px');
});

test('COLL-A04-F07 shows a bounded preview until expanded', async () => {
  const { element, panel } = await mount({ lines: 2 });
  expect(panel?.hasAttribute('data-preview')).toBe(true);
  expect(panel?.hasAttribute('inert')).toBe(true);
  expect(await element.toggle(true)).toBe(true);
  expect(panel?.hasAttribute('data-preview')).toBe(false);
});

test('COLL-A04-F08 measures preview overflow after slot changes', async () => {
  const { element, panel } = await mount({ lines: 2, autoToggle: true });
  const content = panel?.querySelector<HTMLElement>('[part=content]');
  if (!content) throw new Error('Missing preview content');
  content.style.lineHeight = '20px';
  Object.defineProperty(content, 'scrollHeight', {
    configurable: true,
    value: 20,
  });
  content.querySelector('slot')?.dispatchEvent(new Event('slotchange'));
  await element.updateComplete;
  expect(
    element.shadowRoot?.querySelector('[part=header]')?.hasAttribute('hidden'),
  ).toBe(true);
  Object.defineProperty(content, 'scrollHeight', {
    configurable: true,
    value: 80,
  });
  content.querySelector('slot')?.dispatchEvent(new Event('slotchange'));
  await element.updateComplete;
  expect(
    element.shadowRoot?.querySelector('[part=header]')?.hasAttribute('hidden'),
  ).toBe(false);
});

test('COLL-A04-F09 keeps lazy print content available without opening the disclosure', async () => {
  const { element, panel } = await mount({
    printExpand: true,
    lazy: true,
    keepMounted: false,
  });
  expect(element.hasAttribute('print-expand')).toBe(true);
  expect(panel?.hidden).toBe(true);
  expect(panel?.querySelector('slot')).not.toBeNull();
});

test('COLL-A04-F10 reports validation count and reveals the first invalid control', async () => {
  const { element } = await mount({ validation: 2 });
  const form = document.createElement('form');
  const input = document.createElement('input');
  input.required = true;
  document.body.append(form);
  form.append(element);
  element.append(input);
  expect(
    element.shadowRoot?.querySelector('[part=validation]')?.textContent,
  ).toContain('2 errors');
  expect(form.checkValidity()).toBe(false);
  await element.updateComplete;
  expect(element.open).toBe(true);
});

test('COLL-A04-F11 and F12 emit ordered state and local interaction payloads', async () => {
  const { element } = await mount({ id: 'report' });
  const order: string[] = [];
  element.addEventListener('war-toggle', () => order.push('toggle'));
  element.addEventListener('war-collapse-change', (event) => {
    order.push('change');
    expect(event.detail).toEqual({
      id: 'report',
      open: true,
      previous: false,
      source: 'method',
    });
  });
  element.addEventListener('war-collapse-interaction', (event) => {
    order.push('interaction');
    expect(event.detail).toEqual({
      open: true,
      source: 'method',
    });
  });
  expect(await element.toggle(true)).toBe(true);
  expect(order).toEqual(['toggle', 'change', 'interaction']);
});
