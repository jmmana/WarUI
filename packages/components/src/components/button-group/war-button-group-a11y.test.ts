import { afterEach, expect, test, vi } from 'vitest';
import '../button/war-button.js';
import { WarButton } from '../button/war-button.js';
import {
  changeSummary,
  describe,
  keyboardAlternatives,
  keymap,
  resolveGroupKey,
  textAlternative,
  type ButtonGroupA11ySnapshot,
} from './button-group-a11y.js';
import { WarButtonGroup } from './war-button-group.js';

type Item = string | [string, Record<string, string>];

function button(text: string, attrs: Record<string, string> = {}): WarButton {
  const el = document.createElement('war-button') as WarButton;
  el.textContent = text;
  for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
  return el;
}

async function settle(group: WarButtonGroup): Promise<void> {
  await group.updateComplete;
  for (const child of kids(group)) await child.updateComplete;
  await group.updateComplete;
}

async function make(
  attrs: Record<string, string> = {},
  items: Item[] = ['Bold', 'Italic', 'Underline'],
): Promise<WarButtonGroup> {
  const group = new WarButtonGroup();
  if (!('label' in attrs) && !('aria-label' in attrs) && !('aria-labelledby' in attrs) && !('title' in attrs)) {
    group.setAttribute('label', 'Format');
  }
  for (const [name, value] of Object.entries(attrs)) {
    group.setAttribute(name, value);
  }
  for (const item of items) {
    group.append(Array.isArray(item) ? button(item[0], item[1]) : button(item));
  }
  document.body.append(group);
  await settle(group);
  return group;
}

const kids = (group: WarButtonGroup): WarButton[] => [
  ...group.querySelectorAll<WarButton>(':scope > war-button'),
];
const part = (group: WarButtonGroup, name: string): HTMLElement | null =>
  group.shadowRoot?.querySelector<HTMLElement>(`[part~="${name}"]`) ?? null;
const base = (el: WarButton): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>('[part="base"]')!;

function fireKey(
  target: EventTarget,
  key: string,
  init: KeyboardEventInit = {},
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    composed: true,
    cancelable: true,
    ...init,
  });
  target.dispatchEvent(event);
  return event;
}

afterEach(() => {
  document.body.replaceChildren();
  WarButtonGroup.development = false;
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

// ---- F01 Role and accessible name ----

test('BUTTO-A05-F01 computes accessible name from label, aria-label, aria-labelledby, or title and supports toolbar role', async () => {
  const group = await make({ label: 'Text formatting', 'hide-label': '' });
  const inner = part(group, 'group')!;
  expect(inner.getAttribute('role')).toBe('group');
  expect(inner.getAttribute('aria-labelledby')).toBe('label');
  expect(group.accessibleName).toBe('Text formatting');
  expect(part(group, 'label')?.hasAttribute('data-hidden')).toBe(true);
  expect(inner.getAttribute('aria-description')).toContain('3 actions: Bold, Italic, Underline');

  const ext = document.createElement('span');
  ext.id = 'ext-heading';
  ext.textContent = 'External heading';
  document.body.append(ext);
  const labelledBy = await make({ 'aria-labelledby': 'ext-heading', role: 'toolbar' });
  expect(part(labelledBy, 'group')?.getAttribute('role')).toBe('toolbar');
  expect(part(labelledBy, 'group')?.getAttribute('aria-label')).toBe('External heading');
  expect(labelledBy.accessibleName).toBe('External heading');

  const titled = await make({ title: 'Paragraph alignment' });
  expect(titled.accessibleName).toBe('Paragraph alignment');
  expect(part(titled, 'group')?.getAttribute('aria-label')).toBe('Paragraph alignment');
});

test('BUTTO-A05-F01 warns in development when no accessible name is given and links aria-describedby', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  WarButtonGroup.development = true;
  const unlabelled = new WarButtonGroup();
  unlabelled.append(button('Bold'));
  document.body.append(unlabelled);
  await settle(unlabelled);
  expect(warn).toHaveBeenCalledWith(
    expect.stringContaining('needs an accessible name'),
  );

  const extDesc = document.createElement('p');
  extDesc.id = 'ext-desc';
  extDesc.textContent = 'Choose one alignment';
  document.body.append(extDesc);
  const described = await make({
    label: 'Alignment',
    'aria-describedby': 'ext-desc',
    'text-alternative': 'sr-only',
    mode: 'single',
    value: 'Bold',
  });
  const describedBy = part(described, 'group')!.getAttribute('aria-describedby')!;
  expect(describedBy).toContain('host-description');
  expect(describedBy).toContain('text-alternative');
  expect(described.shadowRoot!.getElementById('host-description')?.textContent).toBe('Choose one alignment');
  expect(described.shadowRoot!.getElementById('text-alternative')?.textContent).toContain('selected: Bold');
});

// ---- F02 Keyboard map ----

test('BUTTO-A05-F02 keymap documents all interactions and arrow/Home/End navigation moves focus without browser conflicts', async () => {
  const group = await make({ orientation: 'horizontal' });
  const keys = group.keymap;
  expect(keys.map((k) => k.action)).toEqual(
    expect.arrayContaining(['next', 'prev', 'first', 'last', 'activate', 'dismiss']),
  );

  const keyEvents: CustomEvent<{ key: string; action: string }>[] = [];
  group.addEventListener('war-button-group-key', (e) =>
    keyEvents.push(e as CustomEvent<{ key: string; action: string }>),
  );

  base(kids(group)[0]!).focus();
  fireKey(base(kids(group)[0]!), 'ArrowRight');
  expect(kids(group)[1]!.shadowRoot!.activeElement).toBe(base(kids(group)[1]!));

  fireKey(base(kids(group)[1]!), 'End');
  expect(kids(group)[2]!.shadowRoot!.activeElement).toBe(base(kids(group)[2]!));

  fireKey(base(kids(group)[2]!), 'Home');
  expect(kids(group)[0]!.shadowRoot!.activeElement).toBe(base(kids(group)[0]!));

  fireKey(base(kids(group)[0]!), 'ArrowLeft');
  expect(kids(group)[2]!.shadowRoot!.activeElement).toBe(base(kids(group)[2]!));

  expect(keyEvents.map((e) => e.detail.action)).toEqual(['next', 'last', 'first', 'prev']);

  // Modifier keys and IME composition are ignored so browser/OS shortcuts are never stolen
  const ctrlEvent = fireKey(base(kids(group)[2]!), 'ArrowLeft', { ctrlKey: true });
  expect(ctrlEvent.defaultPrevented).toBe(false);
  expect(resolveGroupKey({ key: 'ArrowRight', ctrlKey: false, metaKey: false, altKey: false, isComposing: true, keyCode: 229 }, { axis: 'x', rtl: false })).toBeNull();
});

test('BUTTO-A05-F02 RTL reverses horizontal arrow navigation and vertical uses ArrowUp/ArrowDown', async () => {
  const rtl = await make({ dir: 'rtl' });
  base(kids(rtl)[0]!).focus();
  fireKey(base(kids(rtl)[0]!), 'ArrowLeft');
  expect(kids(rtl)[1]!.shadowRoot!.activeElement).toBe(base(kids(rtl)[1]!));

  const vertical = await make({ orientation: 'vertical' });
  expect(keymap({ orientation: 'vertical' })[0]!.keys).toEqual(['ArrowDown']);
  base(kids(vertical)[0]!).focus();
  fireKey(base(kids(vertical)[0]!), 'ArrowDown');
  expect(kids(vertical)[1]!.shadowRoot!.activeElement).toBe(base(kids(vertical)[1]!));
  fireKey(base(kids(vertical)[1]!), 'ArrowUp');
  expect(kids(vertical)[0]!.shadowRoot!.activeElement).toBe(base(kids(vertical)[0]!));
});

// ---- F03 Focus management ----

test('BUTTO-A05-F03 focus() lands on selected or first focusable button and recovers when focused button is removed', async () => {
  const group = await make({ mode: 'single', value: 'Italic' });
  group.focus();
  expect(kids(group)[1]!.shadowRoot!.activeElement).toBe(base(kids(group)[1]!));

  // Removing the currently focused button moves focus cleanly to a neighbor instead of leaving it orphaned
  kids(group)[1]!.remove();
  group.shadowRoot?.querySelector('slot')?.dispatchEvent(new Event('slotchange'));
  await settle(group);
  expect(kids(group)[1]!.shadowRoot!.activeElement).toBe(base(kids(group)[1]!));

  // Hard-disabled buttons are skipped; soft-disabled buttons stay focusable
  const mixed = await make({}, [
    ['One', { disabled: '' }],
    ['Two', { 'soft-disabled': '' }],
    'Three',
  ]);
  mixed.focus();
  expect(kids(mixed)[1]!.shadowRoot!.activeElement).toBe(base(kids(mixed)[1]!));

  // No keyboard trap: Tab is never prevented
  const tabEvent = fireKey(base(kids(mixed)[1]!), 'Tab');
  expect(tabEvent.defaultPrevented).toBe(false);
});

// ---- F04 Screen-reader announcements ----

test('BUTTO-A05-F04 groups bursts into one polite live-region message and respects announce-level verbosity', async () => {
  vi.useFakeTimers();
  const group = await make({ mode: 'multiple', 'announce-level': 'normal' });
  const live = part(group, 'live-region')!;
  expect(live.getAttribute('role')).toBe('status');
  expect(live.getAttribute('aria-live')).toBe('polite');
  expect(group.shadowRoot!.querySelectorAll('[aria-live="polite"]')).toHaveLength(1);

  const announced: string[] = [];
  group.addEventListener('war-button-group-announce', (e) =>
    announced.push((e as CustomEvent<{ message: string }>).detail.message),
  );

  group.announce('First update');
  group.announce('Second update');
  group.announce('Second update');
  expect(live.textContent).toBe('');

  await vi.advanceTimersByTimeAsync(160);
  await settle(group);
  expect(live.textContent).toBe('First update. Second update');
  expect(announced).toEqual(['First update. Second update']);

  // Verbose messages are suppressed in normal mode, allowed in verbose mode
  group.announce('Verbose detail', { level: 'verbose', immediate: true });
  expect(live.textContent).toBe('First update. Second update');

  group.announceLevel = 'verbose';
  await settle(group);
  group.announce('Verbose detail', { level: 'verbose', immediate: true });
  await settle(group);
  expect(live.textContent).toBe('Verbose detail');

  // Off mode mutes all announcements
  group.announceLevel = 'off';
  await settle(group);
  group.announce('Should not speak', { level: 'minimal', immediate: true });
  await settle(group);
  expect(live.textContent).toBe('Verbose detail');
});

// ---- F05 Data as text alternative ----

test('BUTTO-A05-F05 describe() and textAlternative expose full state as hidden, sr-only, or visible text', async () => {
  const group = await make({ mode: 'multiple', values: 'Bold,Underline' });
  expect(group.describe()).toBe(
    'Format: 3 buttons (Bold, Italic, Underline); selected: Bold, Underline',
  );
  expect(group.describe('list')).toBe(
    'Format: 1 of 3: Bold (selected); 2 of 3: Italic (not selected); 3 of 3: Underline (selected)',
  );
  expect(part(group, 'text-alternative')).toBeNull();

  group.textAlternative = 'sr-only';
  await settle(group);
  const srAlt = part(group, 'text-alternative')!;
  expect(srAlt.hasAttribute('data-sr-only')).toBe(true);
  expect(srAlt.textContent?.trim()).toContain('selected: Bold, Underline');

  group.textAlternative = 'visible';
  await settle(group);
  expect(part(group, 'text-alternative')!.hasAttribute('data-sr-only')).toBe(false);

  const empty = textAlternative({
    label: 'Empty',
    mode: 'single',
    disabled: false,
    readOnly: false,
    items: [],
  });
  expect(empty).toBe('Empty: No buttons');
});

// ---- F06 Item-level semantics ----

test('BUTTO-A05-F06 exposes aria-posinset and aria-setsize in logical order, skipping hidden items', async () => {
  const group = await make({ mode: 'single', value: 'Bold' });
  expect(kids(group).map((k) => [k.getAttribute('aria-posinset'), k.getAttribute('aria-setsize')])).toEqual([
    ['1', '3'],
    ['2', '3'],
    ['3', '3'],
  ]);

  kids(group)[1]!.hidden = true;
  group.requestUpdate();
  await settle(group);
  expect(kids(group)[0]!.getAttribute('aria-posinset')).toBe('1');
  expect(kids(group)[0]!.getAttribute('aria-setsize')).toBe('2');
  expect(kids(group)[1]!.hasAttribute('aria-posinset')).toBe(false);
  expect(kids(group)[2]!.getAttribute('aria-posinset')).toBe('2');
  expect(kids(group)[2]!.getAttribute('aria-setsize')).toBe('2');

  // States update immediately on selection change
  kids(group)[2]!.click();
  await settle(group);
  expect(base(kids(group)[2]!).getAttribute('aria-pressed')).toBe('true');
});

// ---- F07 Pointer-free alternatives ----

test('BUTTO-A05-F07 keyboardAlternatives documents non-pointer paths and pointer-disabled keeps keyboard working', async () => {
  const group = await make(
    { mode: 'single', 'pointer-disabled': '' },
    [
      ['Save', { tooltip: 'Save file', confirm: 'Save now?' }],
      ['Step', { repeat: '' }],
    ],
  );
  const alts = group.keyboardAlternatives;
  expect(alts.map((a) => a.pointerAction)).toEqual(
    expect.arrayContaining(['click', 'hover', 'long-press', 'confirm-click']),
  );
  expect(keyboardAlternatives({ hasMenu: true }).some((a) => a.pointerAction === 'menu-click')).toBe(true);

  const styleCss = [WarButtonGroup.styles].flat(3).map((s) => String((s as { cssText?: string }).cssText ?? '')).join('\n');
  expect(styleCss).toContain(':host([pointer-disabled])');

  // Keyboard navigation & focus still operate normally when pointer-disabled is set
  group.focus();
  fireKey(base(kids(group)[0]!), 'ArrowRight');
  expect(kids(group)[1]!.shadowRoot!.activeElement).toBe(base(kids(group)[1]!));
});

// ---- F08 Tooltips and hover content ----

test('BUTTO-A05-F08 tooltips respect show-on-focus, F1 re-open, Escape dismiss, and persist when hovered', async () => {
  const group = await make({}, [['Save', { tooltip: 'Save document' }]]);
  const tip = part(group, 'tooltip')!;

  // Focus opens tooltip immediately when show-on-focus is true
  kids(group)[0]!.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
  await settle(group);
  expect(tip.hidden).toBe(false);
  expect(tip.getAttribute('role')).toBe('tooltip');

  // Leaving the button onto the tooltip itself keeps it open
  kids(group)[0]!.dispatchEvent(
    new MouseEvent('pointerout', { bubbles: true, composed: true, relatedTarget: tip }),
  );
  await settle(group);
  expect(tip.hidden).toBe(false);

  // Leaving the tooltip hides it
  tip.dispatchEvent(
    new MouseEvent('pointerleave', { bubbles: true, relatedTarget: document.body }),
  );
  await settle(group);
  expect(tip.hidden).toBe(true);

  // F1 re-opens tooltip on focused button; Escape dismisses
  base(kids(group)[0]!).focus();
  fireKey(base(kids(group)[0]!), 'F1');
  await settle(group);
  expect(tip.hidden).toBe(false);
  fireKey(base(kids(group)[0]!), 'Escape');
  await settle(group);
  expect(tip.hidden).toBe(true);

  // show-on-focus="false" disables auto-show on focus
  group.showOnFocus = false;
  await settle(group);
  kids(group)[0]!.dispatchEvent(new FocusEvent('focusin', { bubbles: true, composed: true }));
  await settle(group);
  expect(tip.hidden).toBe(true);
});

// ---- F09 High contrast and forced colours ----

test('BUTTO-A05-F09 includes forced-colors system colour rules and preview attribute without colour-only indicators', async () => {
  const group = await make({ 'forced-colors': '', mode: 'single', value: 'Bold', indicator: 'check' });
  expect(group.forcedColors).toBe(true);
  expect(group.hasAttribute('forced-colors')).toBe(true);
  // Check indicator icon is rendered as non-colour marker
  expect(kids(group)[0]!.querySelector('[data-war-group-check]')).not.toBeNull();

  const css = [WarButtonGroup.styles].flat(3).map((s) => String((s as { cssText?: string }).cssText ?? '')).join('\n');
  expect(css).toContain('@media (forced-colors: active)');
  expect(css).toContain(':host([forced-colors])');
  expect(css).toContain('Highlight');
  expect(css).toContain('CanvasText');
  expect(css).toContain('GrayText');
});

// ---- F10 Reduced motion ----

test('BUTTO-A05-F10 motion="auto|reduce|full" controls transitions and repeat timing override', async () => {
  vi.useFakeTimers();
  const group = await make({ motion: 'reduce' }, [['Step', { repeat: '' }]]);
  expect(group.getAttribute('motion')).toBe('reduce');
  const css = [WarButtonGroup.styles].flat(3).map((s) => String((s as { cssText?: string }).cssText ?? '')).join('\n');
  expect(css).toContain(":host([motion='reduce'])");
  expect(css).toContain(":host([motion='full'])");
  expect(css).toContain('transition: none !important');

  // With motion="reduce", repeat interval stays >= 250ms even if repeat-interval is 50ms
  group.repeatDelay = 50;
  group.repeatInterval = 50;
  await settle(group);
  const repeats: number[] = [];
  group.addEventListener('war-repeat', (e) =>
    repeats.push((e as CustomEvent<{ count: number }>).detail.count),
  );
  kids(group)[0]!.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true, composed: true, button: 0 }));
  await vi.advanceTimersByTimeAsync(200);
  expect(repeats).toEqual([1]);
  await vi.advanceTimersByTimeAsync(250);
  expect(repeats).toEqual([1, 2]);
  document.dispatchEvent(new MouseEvent('pointerup', { bubbles: true }));

  group.motion = 'full';
  await settle(group);
  expect(group.getAttribute('motion')).toBe('full');
});

// ---- F11 Touch and magnification ----

test('BUTTO-A05-F11 touch-targets and size support large hit areas and zoom-safe layout rules', async () => {
  const group = await make({ 'touch-targets': '', size: 'lg', responsive: 'wrap' });
  expect(group.touchTargets).toBe(true);
  expect(group.hasAttribute('touch-targets')).toBe(true);
  const css = [WarButtonGroup.styles].flat(3).map((s) => String((s as { cssText?: string }).cssText ?? '')).join('\n');
  expect(css).toContain(':host([touch-targets])');
  expect(css).toContain('--war-control-block-size: 2.75rem');
  expect(css).toContain('@media (pointer: coarse)');
  expect(css).toContain('max-inline-size: 100%');
});

// ---- F12 Descriptions of change over time ----

test('BUTTO-A05-F12 describeChanges() and changeSummary report deltas on demand and speak via polite live region', async () => {
  vi.useFakeTimers();
  const group = await make({ mode: 'multiple', values: 'Bold' }, [
    ['Bold', { badge: '2' }],
    'Italic',
  ]);
  expect(group.changeSummary).toBe('No changes since the last summary');

  kids(group)[1]!.click();
  kids(group)[0]!.setAttribute('badge', '5');
  group.append(button('Strike'));
  await settle(group);

  expect(group.changeSummary).toContain('Added Strike');
  expect(group.changeSummary).toContain('Selected Italic');
  expect(group.changeSummary).toContain('Bold increased by 3 (2 to 5)');

  const events: string[] = [];
  group.addEventListener('war-button-group-change-summary', (e) =>
    events.push((e as CustomEvent<{ summary: string }>).detail.summary),
  );

  const spoken = group.describeChanges();
  expect(spoken).toContain('Added Strike');
  expect(events).toEqual([spoken]);

  await vi.advanceTimersByTimeAsync(160);
  await settle(group);
  expect(part(group, 'live-region')!.textContent).toContain('Added Strike');

  // Subsequent call with no further changes reports no changes
  expect(group.describeChanges(false)).toBe('No changes since the last summary');

  // Pure helper handles no-change & large-change edge cases
  const prev: ButtonGroupA11ySnapshot = {
    label: 'Tools',
    mode: 'multiple',
    disabled: false,
    readOnly: false,
    items: [
      { label: 'One', value: '1', selected: false, disabled: false, loading: false, position: 1, size: 1 },
    ],
  };
  const next: ButtonGroupA11ySnapshot = {
    ...prev,
    items: [
      ...prev.items,
      { label: 'Two', value: '2', selected: false, disabled: false, loading: false, position: 2, size: 5 },
      { label: 'Three', value: '3', selected: false, disabled: false, loading: false, position: 3, size: 5 },
      { label: 'Four', value: '4', selected: false, disabled: false, loading: false, position: 4, size: 5 },
      { label: 'Five', value: '5', selected: false, disabled: false, loading: false, position: 5, size: 5 },
    ],
  };
  expect(changeSummary(prev, prev)).toBe('No changes since the last summary');
  expect(changeSummary(prev, next)).toBe('4 buttons added');
  expect(describe(prev)).toContain('1 button (One); selected: none');
});
