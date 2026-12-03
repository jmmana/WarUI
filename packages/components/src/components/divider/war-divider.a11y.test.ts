import { afterEach, expect, test, vi } from 'vitest';
import type { CSSResult, CSSResultGroup } from 'lit';
import { WarUITestMode, setDevMode } from '../../base/dev-warn.js';
import { WarDivider, WAR_DIVIDER_KEYMAP } from './war-divider.js';
import { inspectItems } from './testing.js';

async function add(
  attributes: Record<string, string> = {},
): Promise<WarDivider> {
  const divider = new WarDivider();
  for (const [name, value] of Object.entries(attributes))
    divider.setAttribute(name, value);
  document.body.append(divider);
  await divider.updateComplete;
  return divider;
}

function region(): HTMLElement | null {
  return document.querySelector('[data-war-live-region="polite"]');
}

function part(divider: WarDivider, name: string): HTMLElement | null {
  return (
    divider.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`) ?? null
  );
}

function cssText(group: CSSResultGroup): string {
  return Array.isArray(group)
    ? group.map((item) => cssText(item)).join('')
    : ((group as CSSResult).cssText ?? '');
}

function styles(): string {
  return cssText(WarDivider.styles);
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  setDevMode(false);
  WarUITestMode.silentWarnings = false;
});

// F01
test('A05-F01 computes a name from aria-labelledby, aria-label or label, in that order', async () => {
  const d = await add({ label: 'Section' });
  expect(d.accessibleName).toBe('Section');
  d.setAttribute('aria-label', 'Author name');
  d.label = 'Changed';
  await d.updateComplete;
  expect(d.accessibleName).toBe('Author name');
  expect(d.getAttribute('aria-label')).toBe('Author name');
  const source = document.createElement('span');
  source.id = 'name-source';
  source.textContent = 'From element';
  document.body.append(source);
  d.setAttribute('aria-labelledby', 'name-source');
  d.requestUpdate();
  await d.updateComplete;
  expect(d.accessibleName).toBe('From element');
  d.removeAttribute('aria-labelledby');
  d.removeAttribute('aria-label');
  await d.updateComplete;
  d.requestUpdate();
  await d.updateComplete;
  expect(d.accessibleName).toBe('Changed');
  d.label = 'Updated';
  await d.updateComplete;
  expect(d.getAttribute('aria-label')).toBe('Updated');
});

test('A05-F01 the description summarises line, label and spacing', async () => {
  const d = await add({
    label: 'Chapter',
    spacing: 'md',
    'line-style': 'dashed',
  });
  expect(d.getAttribute('aria-description')).toBe(
    'Horizontal dashed divider, label "Chapter", md spacing.',
  );
  expect(d.describe()).toBe(d.getAttribute('aria-description'));
  d.removeAttribute('label');
  await d.updateComplete;
  expect(d.getAttribute('aria-description')).toContain('no label');
  d.setAttribute('decorative', '');
  await d.updateComplete;
  expect(d.hasAttribute('aria-description')).toBe(false);
  expect(d.accessibleName).toBe('');
});

test('A05-F01 a missing name is reported in development and a long label stays complete', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  await add();
  expect(warn).not.toHaveBeenCalled();
  setDevMode(true);
  const d = await add();
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn.mock.calls[0]?.[0]).toContain('no accessible name');
  d.requestUpdate();
  await d.updateComplete;
  expect(warn).toHaveBeenCalledTimes(1);
  warn.mockRestore();
  const long = 'x'.repeat(400);
  const l = await add({ label: long });
  expect(l.getAttribute('aria-label')).toBe(long);
});

// F02
test('A05-F02 publishes a documented key map that avoids browser shortcuts', async () => {
  const d = await add({ label: 'S', collapsible: '', action: 'Go' });
  const keys = d.keymap.map((binding) => `${binding.key}:${binding.action}`);
  expect(keys).toEqual(
    expect.arrayContaining([
      'Enter:toggle',
      'Space:toggle',
      'Enter:action',
      'Space:action',
      'Tab:move-focus',
    ]),
  );
  expect(d.keymapHelp).toContain('Enter: Expand or collapse the section.');
  for (const binding of WAR_DIVIDER_KEYMAP)
    expect(['Enter', 'Space', 'Escape', 'Tab']).toContain(binding.key);
  const plain = await add({ label: 'S' });
  expect(plain.keymap.map((b) => b.action)).toEqual(['move-focus']);
});

test('A05-F02 key presses on controls are reported once, held keys and IME are ignored', async () => {
  const d = await add({ label: 'S', collapsible: '' });
  const seen: string[] = [];
  d.addEventListener('war-divider-key', (e) =>
    seen.push(
      (e as CustomEvent<{ key: string; action: string }>).detail.action,
    ),
  );
  const toggle = d.shadowRoot?.querySelector<HTMLElement>('button.toggle');
  const press = (init: KeyboardEventInit) => {
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    });
    toggle?.dispatchEvent(event);
    return event;
  };
  press({ key: 'Enter' });
  press({ key: ' ' });
  const held = press({ key: 'Enter', repeat: true });
  press({ key: 'Enter', isComposing: true });
  press({ key: 'Enter', ctrlKey: true });
  expect(seen).toEqual(['toggle', 'toggle']);
  expect(held.defaultPrevented).toBe(true);
});

// F03
test('A05-F03 focus() lands on the first control and Tab is never trapped', async () => {
  const d = await add({ label: 'S', collapsible: '', action: 'Go' });
  d.focus();
  expect(d.shadowRoot?.activeElement?.classList.contains('toggle')).toBe(true);
  const tab = new KeyboardEvent('keydown', {
    key: 'Tab',
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  d.shadowRoot?.activeElement?.dispatchEvent(tab);
  expect(tab.defaultPrevented).toBe(false);
});

test('A05-F03 focus stays on the toggle after it changes and is restored when its control is removed', async () => {
  const d = await add({ label: 'S', collapsible: '', action: 'Go' });
  const toggle = d.shadowRoot?.querySelector<HTMLElement>('button.toggle');
  toggle?.focus();
  toggle?.click();
  await d.updateComplete;
  expect(d.shadowRoot?.activeElement?.classList.contains('toggle')).toBe(true);
  const action = d.shadowRoot?.querySelector<HTMLElement>('button.action');
  action?.focus();
  d.removeAttribute('action');
  await d.updateComplete;
  expect(d.shadowRoot?.activeElement?.classList.contains('toggle')).toBe(true);
  d.removeAttribute('collapsible');
  d.shadowRoot?.querySelector<HTMLElement>('button.toggle')?.focus();
  d.removeAttribute('label');
  await d.updateComplete;
  expect(document.activeElement).toBe(d);
  expect(d.getAttribute('tabindex')).toBe('-1');
});

test('A05-F03 focus rings are drawn with the focus tokens', () => {
  const css = styles();
  expect(css).toContain(':focus-visible');
  expect(css).toContain('--war-color-focus-ring');
});

// F04
test('A05-F04 announces key changes politely and groups bursts into one message', async () => {
  vi.useFakeTimers();
  const d = await add({ label: 'S', collapsible: '', count: '1' });
  d.toggle(false);
  d.count = '2';
  d.count = '3';
  await d.updateComplete;
  expect(region()?.textContent).toBe('');
  vi.advanceTimersByTime(400);
  expect(region()?.textContent).toBe('1 S collapsed. 3 S');
  expect(document.querySelectorAll('[data-war-live-region]').length).toBe(1);
  await add({ label: 'Other' });
  expect(document.querySelectorAll('[data-war-live-region]').length).toBe(1);
});

test('A05-F04 verbosity is configurable and off mutes everything', async () => {
  vi.useFakeTimers();
  const d = await add({ label: 'S', spacing: 'sm' });
  d.spacing = 'lg';
  await d.updateComplete;
  vi.advanceTimersByTime(400);
  expect(region()?.textContent).toBe('');
  d.announceLevel = 'verbose';
  d.spacing = 'xl';
  await d.updateComplete;
  vi.advanceTimersByTime(400);
  expect(region()?.textContent).toBe('spacing changed from "lg" to "xl".');
  d.announceLevel = 'off';
  d.spacing = 'sm';
  d.announce('manual');
  await d.updateComplete;
  vi.advanceTimersByTime(400);
  expect(region()?.textContent).toBe('spacing changed from "lg" to "xl".');
  d.announceLevel = 'minimal';
  d.items = [];
  await d.updateComplete;
  vi.advanceTimersByTime(400);
  expect(region()?.textContent).toBe('spacing changed from "lg" to "xl".');
});

// F05
test('A05-F05 the text alternative can be visible, screen-reader only or absent and matches the visual state', async () => {
  const d = await add({ label: 'Part one', spacing: 'lg' });
  expect(part(d, 'description')).toBeNull();
  d.textAlternative = 'visible';
  await d.updateComplete;
  const visible = part(d, 'description');
  expect(visible?.textContent).toBe(d.describe());
  expect(visible?.classList.contains('sr-only')).toBe(false);
  d.textAlternative = 'sr-only';
  d.label = 'Part two';
  await d.updateComplete;
  const hidden = part(d, 'description');
  expect(hidden?.classList.contains('sr-only')).toBe(true);
  expect(hidden?.textContent).toContain('Part two');
  expect(d.getAttribute('aria-description')).toBe(hidden?.textContent);
  d.textAlternative = 'bogus';
  await d.updateComplete;
  expect(part(d, 'description')).toBeNull();
});

test('A05-F05 empty and large data are described', async () => {
  const d = await add();
  expect(d.describe()).toBe('Horizontal solid divider, no label, no spacing.');
  d.items = Array.from({ length: 500 }, (_, i) => `Item ${i}`);
  await d.updateComplete;
  expect(d.describe()).toContain('500 items');
});

// F06
test('A05-F06 items expose name, position and size and update immediately', async () => {
  const d = await add({ label: 'Days' });
  d.items = ['Today', { label: 'Hidden', hidden: true }, { tone: 'danger' }];
  await d.updateComplete;
  expect(d.getAttribute('role')).toBe('list');
  expect(inspectItems(d)).toEqual([
    { name: 'Today', position: 1, size: 2 },
    { name: 'Divider 2', position: 2, size: 2 },
  ]);
  expect(
    d.shadowRoot?.querySelector('[part="item"]')?.getAttribute('role'),
  ).toBe('listitem');
  d.items = ['A', 'B', 'C'];
  await d.updateComplete;
  expect(inspectItems(d).map((i) => i.size)).toEqual([3, 3, 3]);
  d.items = undefined;
  await d.updateComplete;
  expect(d.getAttribute('role')).toBe('separator');
});

// F07
test('A05-F07 every pointer action has a labelled keyboard alternative that works without a pointer', async () => {
  const d = await add({ label: 'S', collapsible: '', action: 'Go' });
  d.style.pointerEvents = 'none';
  const controls = d.keyboardAlternatives.map((a) => a.control);
  expect(controls).toEqual(['toggle', 'action']);
  for (const a of d.keyboardAlternatives) {
    expect(a.pointer).not.toBe('');
    expect(a.alternative).toMatch(/Enter or Space/);
  }
  vi.useFakeTimers();
  const actions = vi.fn();
  d.addEventListener('war-divider-action', actions);
  d.triggerAction();
  d.toggle(false);
  expect(actions).toHaveBeenCalledTimes(1);
  expect(d.expanded).toBe(false);
  vi.advanceTimersByTime(400);
  expect(region()?.textContent).toBe('Go activated. S collapsed.');
  const plain = await add({ label: 'S' });
  expect(plain.keyboardAlternatives).toEqual([]);
});

// F08
async function withTooltip(): Promise<WarDivider> {
  const d = new WarDivider();
  d.setAttribute('label', 'Section');
  d.setAttribute('collapsible', '');
  d.innerHTML = '<span slot="tooltip">More detail</span>';
  document.body.append(d);
  await d.updateComplete;
  d.shadowRoot
    ?.querySelector('slot[name="tooltip"]')
    ?.dispatchEvent(new Event('slotchange'));
  await d.updateComplete;
  return d;
}

test('A05-F08 details appear on focus, persist while hovered and are dismissed with Escape', async () => {
  const d = await withTooltip();
  const tip = () => part(d, 'tooltip');
  expect(tip()?.getAttribute('role')).toBe('tooltip');
  expect(tip()?.hidden).toBe(true);
  expect(
    d.shadowRoot
      ?.querySelector('button.toggle')
      ?.getAttribute('aria-describedby'),
  ).toBe(tip()?.id);
  part(d, 'label')?.dispatchEvent(new FocusEvent('focusin'));
  await d.updateComplete;
  expect(tip()?.hidden).toBe(false);
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await d.updateComplete;
  expect(tip()?.hidden).toBe(true);
  part(d, 'label')?.dispatchEvent(new MouseEvent('mouseenter'));
  await d.updateComplete;
  expect(tip()?.hidden).toBe(false);
  part(d, 'label')?.dispatchEvent(new FocusEvent('focusout'));
  await d.updateComplete;
  expect(tip()?.hidden).toBe(true);
  expect(d.getAttribute('aria-description')).toContain('More detail');
});

test('A05-F08 show-on-focus can be turned off and long content wraps', async () => {
  const d = await withTooltip();
  d.showOnFocus = false;
  part(d, 'label')?.dispatchEvent(new FocusEvent('focusin'));
  await d.updateComplete;
  expect(part(d, 'tooltip')?.hidden).toBe(true);
  const css = styles();
  expect(css).toMatch(/\[part='tooltip'\][^}]*overflow-wrap: anywhere/);
});

// F09
test('A05-F09 forced colours keep borders, focus and categories visible without colour', () => {
  const css = styles();
  const forced = css.slice(css.indexOf('@media (forced-colors: active)'));
  expect(forced).toContain('border-color: CanvasText');
  expect(forced).toContain('outline-color: Highlight');
  expect(forced).toMatch(/tone='danger'[^}]*double/);
  expect(forced).toMatch(/tone='warning'[^}]*dashed/);
  expect(forced).toContain('text-decoration: underline');
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
});

// F10
test('A05-F10 motion honours the system preference and a manual override', async () => {
  vi.stubGlobal('matchMedia', () => ({ matches: true }));
  const d = await add();
  expect(d.getAttribute('motion')).toBe('auto');
  expect(d.resolvedMotion).toBe('reduce');
  d.motion = 'full';
  expect(d.resolvedMotion).toBe('full');
  d.motion = 'bogus';
  expect(d.resolvedMotion).toBe('reduce');
  vi.stubGlobal('matchMedia', () => ({ matches: false }));
  expect(d.resolvedMotion).toBe('full');
  d.motion = 'reduce';
  expect(d.resolvedMotion).toBe('reduce');
});

test('A05-F10 reduced motion removes animation and transitions but keeps information', () => {
  const css = styles();
  expect(css).toMatch(
    /\[motion='reduce'\]\[loading\]\) \[part='line'\] \{\s*animation: none/,
  );
  expect(css).toMatch(/\[motion='reduce'\]\) \.chevron \{\s*transition: none/);
  expect(css).toMatch(
    /:not\(\[motion='full'\]\)\[draw-in\]\) \[part='line'\] \{\s*clip-path: none/,
  );
});

// F11
test('A05-F11 touch targets meet the minimum size and text can wrap', async () => {
  const d = await add({ label: 'S', collapsible: '', 'touch-targets': '' });
  expect(d.touchTargets).toBe(true);
  const css = styles();
  expect(css).toContain('--war-divider-target-min: 2.75rem');
  expect(css).toMatch(
    /button\.toggle,\s*button\.action \{[^}]*min-block-size: var\(--war-divider-target-min, 1\.5rem\)/,
  );
  expect(css).toMatch(
    /\[touch-targets\]\) \[part='label'\] \.text \{\s*white-space: normal/,
  );
  expect(css).toContain('(pointer: coarse)');
});

// F12
test('A05-F12 describeChanges lists changes concisely, on demand, and is announced', async () => {
  vi.useFakeTimers();
  const d = await add({ label: 'Intro', spacing: 'sm' });
  expect(d.describeChanges()).toBe('No changes.');
  d.label = 'Outro';
  d.spacing = 'lg';
  await d.updateComplete;
  const summary = d.describeChanges();
  expect(summary).toBe(
    'label changed from "Intro" to "Outro"; spacing changed from "sm" to "lg".',
  );
  expect(d.changeSummary).toBe(summary);
  expect(d.describeChanges()).toBe('No changes.');
  d.label = 'A';
  d.spacing = 'xl';
  d.tone = 'danger';
  d.thickness = '3';
  await d.updateComplete;
  expect(d.describeChanges()).toMatch(/; and 1 more\.$/);
  vi.advanceTimersByTime(400);
  expect(region()?.textContent).toContain('and 1 more');
});
