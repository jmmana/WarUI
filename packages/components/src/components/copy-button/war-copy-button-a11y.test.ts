import { afterEach, beforeEach, expect, test, vi, type Mock } from 'vitest';
import {
  COPY_BUTTON_KEYMAP,
  WarCopyButton,
} from './exports.js';

let clipboard: { writeText: Mock<(text: string) => Promise<void>> };

beforeEach(() => {
  clipboard = { writeText: vi.fn(() => Promise.resolve()) };
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function add(setup: (el: WarCopyButton) => void = () => {}) {
  const el = new WarCopyButton();
  el.clipboard = clipboard;
  el.value = 'WARUI-2026';
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const base = (el: WarCopyButton): HTMLButtonElement =>
  el.shadowRoot!.querySelector<HTMLButtonElement>('[part=base]')!;

const part = <T extends HTMLElement = HTMLElement>(
  el: WarCopyButton,
  name: string,
): T | null => el.shadowRoot?.querySelector<T>(`[part~="${name}"]`) ?? null;

function cssText(): string {
  const collect = (item: unknown): string =>
    Array.isArray(item)
      ? item.map(collect).join('\n')
      : String((item as { cssText?: string }).cssText ?? '');
  return collect(WarCopyButton.styles);
}

function press(
  el: WarCopyButton,
  key: string,
  init: KeyboardEventInit = {},
): KeyboardEvent {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ...init,
  });
  base(el).dispatchEvent(event);
  return event;
}

// ---- COPY-A05-F01: Role and accessible name -------------------------------

test('COPY-A05-F01: computed accessibleName comes from visible text, label, aria-label or aria-labelledby', async () => {
  const plain = await add();
  expect(base(plain).tagName).toBe('BUTTON');
  expect(base(plain).type).toBe('button');
  expect(plain.accessibleName).toBe('Copy');

  const slotted = await add((e) => {
    e.textContent = 'Copy API token';
  });
  expect(slotted.accessibleName).toBe('Copy API token');
  expect(base(slotted).hasAttribute('aria-label')).toBe(false);

  const icon = await add((e) => {
    e.iconOnly = true;
    e.label = 'Copy token';
  });
  expect(icon.accessibleName).toBe('Copy token');
  expect(base(icon).getAttribute('aria-label')).toBe('Copy token');

  const extLabel = document.createElement('span');
  extLabel.id = 'ext-lbl';
  extLabel.textContent = 'External copy label';
  document.body.append(extLabel);
  const labelledBy = await add((e) => {
    e.iconOnly = true;
    e.setAttribute('aria-labelledby', 'ext-lbl');
  });
  expect(labelledBy.accessibleName).toBe('External copy label');
  expect(base(labelledBy).getAttribute('aria-label')).toBe(
    'External copy label',
  );
});

test('COPY-A05-F01: title alone never supplies the name and missing label warns in development', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  WarCopyButton.development = true;
  try {
    const icon = await add((e) => {
      e.iconOnly = true;
      e.title = 'Visual title only';
    });
    expect(icon.accessibleName).toBe('Copy');
    expect(base(icon).getAttribute('aria-label')).toBe('Copy');
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('needs a label'));

    icon.label = 'Copy secret';
    await icon.updateComplete;
    expect(icon.accessibleName).toBe('Copy secret');
  } finally {
    WarCopyButton.development = false;
  }
});

test('COPY-A05-F01: linked description summarises copied text and status via aria-describedby', async () => {
  const el = await add((e) => {
    e.label = 'Copy key';
    e.textAlternative = 'assistive';
  });
  expect(base(el).getAttribute('aria-describedby')).toBe('description');
  expect(part(el, 'description')?.textContent).toContain('WARUI-2026');
  expect(part(el, 'description')?.textContent).toContain('ready to copy');

  await el.copy();
  await el.updateComplete;
  expect(part(el, 'description')?.textContent).toContain('copied');
});

// ---- COPY-A05-F02: Keyboard map -------------------------------------------

test('COPY-A05-F02: keymap is exposed and Enter/Space/Escape run documented actions', async () => {
  const el = await add((e) => {
    e.tooltip = 'Copy code';
  });
  expect(WarCopyButton.keymap).toBe(COPY_BUTTON_KEYMAP);
  expect(el.keymap).toBe(COPY_BUTTON_KEYMAP);
  expect(el.keymap.map((entry) => entry.key)).toEqual(['Enter', ' ', 'Escape']);
  expect(el.keymap.every((entry) => entry.description.length > 0)).toBe(true);

  const actions: string[] = [];
  el.addEventListener('war-copy-button-key', (event) =>
    actions.push((event as CustomEvent<{ action: string }>).detail.action),
  );

  expect(press(el, 'Enter').defaultPrevented).toBe(true);
  await vi.waitFor(() => expect(el.state).toBe('success'));
  expect(clipboard.writeText).toHaveBeenCalledTimes(1);

  expect(press(el, 'Escape').defaultPrevented).toBe(false);
  await el.updateComplete;
  expect(el.state).toBe('idle');

  expect(press(el, ' ').defaultPrevented).toBe(true);
  await vi.waitFor(() => expect(clipboard.writeText).toHaveBeenCalledTimes(2));
  await el.updateComplete;

  expect(actions).toEqual(['copy', 'dismiss', 'copy']);
});

test('COPY-A05-F02: browser shortcuts, Tab, held keys and IME input are ignored', async () => {
  const el = await add();
  expect(press(el, 'Tab').defaultPrevented).toBe(false);
  expect(press(el, 'Enter', { ctrlKey: true }).defaultPrevented).toBe(false);
  expect(press(el, 'Enter', { metaKey: true }).defaultPrevented).toBe(false);
  expect(press(el, 'Enter', { altKey: true }).defaultPrevented).toBe(false);
  expect(press(el, ' ', { shiftKey: true }).defaultPrevented).toBe(false);
  expect(press(el, 'Enter', { repeat: true }).defaultPrevented).toBe(false);
  expect(press(el, 'Enter', { isComposing: true }).defaultPrevented).toBe(
    false,
  );
  expect(clipboard.writeText).not.toHaveBeenCalled();
});

// ---- COPY-A05-F03: Focus management ---------------------------------------

test('COPY-A05-F03: focus() lands on the base button, focus-visible is styled and no keyboard trap exists', async () => {
  const el = await add();
  el.focus();
  expect(el.shadowRoot?.activeElement).toBe(base(el));
  expect(cssText()).toContain(':focus-visible');
  expect(press(el, 'Tab').defaultPrevented).toBe(false);
});

test('COPY-A05-F03: dismissing manual fallback returns focus to base button and focus alone never announces', async () => {
  clipboard.writeText.mockRejectedValue(
    Object.assign(new Error('Denied'), { name: 'NotAllowedError' }),
  );
  Object.defineProperty(document, 'execCommand', {
    value: vi.fn(() => false),
    configurable: true,
  });

  const el = await add();
  base(el).dispatchEvent(new FocusEvent('focus'));
  await el.updateComplete;
  expect(part(el, 'announcer')?.textContent).toBe('');

  press(el, 'Enter');
  await vi.waitFor(() => {
    expect(part(el, 'manual')).not.toBeNull();
  });
  await el.updateComplete;
  const manual = part<HTMLTextAreaElement>(el, 'manual')!;
  expect(el.shadowRoot?.activeElement).toBe(manual);

  manual.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await el.updateComplete;
  expect(part(el, 'manual')).toBeNull();
  expect(el.shadowRoot?.activeElement).toBe(base(el));
});

// ---- COPY-A05-F04: Screen-reader announcements ----------------------------

test('COPY-A05-F04: single polite live region groups bursts and emits war-copy-button-announce', async () => {
  vi.useFakeTimers();
  const el = await add();
  expect(el.shadowRoot?.querySelectorAll('[aria-live]')).toHaveLength(1);
  expect(part(el, 'announcer')?.getAttribute('aria-live')).toBe('polite');

  const events: string[] = [];
  el.addEventListener('war-copy-button-announce', (event) =>
    events.push((event as CustomEvent<{ message: string }>).detail.message),
  );

  el.announce('First', 'k1');
  el.announce('Updated first', 'k1');
  el.announce('Second', 'k2');
  await vi.advanceTimersByTimeAsync(150);
  await el.updateComplete;

  expect(events).toEqual(['Updated first. Second']);
  expect(part(el, 'announcer')?.textContent?.trim()).toBe(
    'Updated first. Second',
  );

  await vi.advanceTimersByTimeAsync(3100);
  await el.updateComplete;
  expect(part(el, 'announcer')?.textContent).toBe('');
});

test('COPY-A05-F04: verbosity off mutes announcements and verbose adds detailed context', async () => {
  vi.useFakeTimers();
  const muted = await add((e) => {
    e.announceLevel = 'off';
  });
  await muted.copy();
  muted.announce('Should not speak');
  await vi.advanceTimersByTimeAsync(200);
  await muted.updateComplete;
  expect(part(muted, 'announcer')?.textContent).toBe('');

  const verbose = await add((e) => {
    e.announceLevel = 'verbose';
  });
  await verbose.copy();
  await verbose.updateComplete;
  expect(part(verbose, 'announcer')?.textContent).toContain('Copied.');
  expect(part(verbose, 'announcer')?.textContent).toContain('WARUI-2026');
});

// ---- COPY-A05-F05: Data as text alternative -------------------------------

test('COPY-A05-F05: textAlternative toggles none, assistive and visible and matches state', async () => {
  const hidden = await add();
  expect(part(hidden, 'description')).toBeNull();

  const assistive = await add((e) => {
    e.textAlternative = 'assistive';
    e.sensitive = true;
  });
  const srEl = part(assistive, 'description')!;
  expect(srEl).not.toBeNull();
  expect(srEl.classList.contains('visually-hidden')).toBe(true);
  expect(srEl.textContent).toContain('sensitive content');
  expect(srEl.textContent).not.toContain('WARUI-2026');
  expect(base(assistive).getAttribute('aria-describedby')).toBe('description');

  const visible = await add((e) => {
    e.textAlternative = 'visible';
  });
  const visEl = part(visible, 'description')!;
  expect(visEl.classList.contains('visually-hidden')).toBe(false);
  expect(visEl.textContent).toBe(visible.describe());
  await visible.copy();
  await visible.updateComplete;
  expect(part(visible, 'description')?.textContent).toContain('copied');
});

// ---- COPY-A05-F06: Item-level semantics -----------------------------------

test('COPY-A05-F06: exposes item name, value, position, setsize and role immediately', async () => {
  const el = await add((e) => {
    e.label = 'Copy token';
    e.itemPosition = 2;
    e.itemCount = 5;
    e.itemRole = 'menuitem';
  });
  expect(base(el).getAttribute('role')).toBe('menuitem');
  expect(base(el).getAttribute('aria-posinset')).toBe('2');
  expect(base(el).getAttribute('aria-setsize')).toBe('5');
  expect(el.getItemState()).toEqual({
    name: 'Copy token',
    value: 'WARUI-2026',
    state: 'idle',
    disabled: false,
    busy: false,
    position: 2,
    size: 5,
    role: 'menuitem',
  });

  await el.copy();
  await el.updateComplete;
  expect(el.getItemState().state).toBe('success');

  el.itemPosition = 9; // invalid (> itemCount)
  await el.updateComplete;
  expect(base(el).hasAttribute('aria-posinset')).toBe(false);
  expect(el.getItemState().position).toBeNull();
});

// ---- COPY-A05-F07: Pointer-free alternatives ------------------------------

test('COPY-A05-F07: keyboardAlternatives lists every pointer action and all actions work via keyboard', async () => {
  const el = await add((e) => {
    e.tooltip = 'Copy code';
    e.overlay = true;
  });
  const alts = el.keyboardAlternatives;
  expect(alts.map((item) => item.pointer)).toEqual([
    'click',
    'hover',
    'leave',
    'select',
  ]);
  expect(alts.every((item) => item.keys.length > 0 && item.label.length > 0)).toBe(
    true,
  );

  press(el, 'Enter');
  await vi.waitFor(() => expect(el.state).toBe('success'));
  await el.updateComplete;
  expect(el.state).toBe('success');
  press(el, 'Escape');
  await el.updateComplete;
  expect(el.state).toBe('idle');
});

// ---- COPY-A05-F08: Tooltips and hover content -----------------------------

test('COPY-A05-F08: tooltip uses ARIA tooltip pattern, shows on focus and hover, persists on tooltip hover and dismisses on Escape', async () => {
  vi.useFakeTimers();
  const el = await add((e) => {
    e.tooltip = 'Copy deployment key';
    e.tooltipDelay = 200;
  });
  const tip = part(el, 'tooltip')!;
  expect(tip.getAttribute('role')).toBe('tooltip');
  expect(tip.hasAttribute('hidden')).toBe(true);
  expect(base(el).getAttribute('aria-describedby')).toBe('tip');

  // Focus opens immediately
  base(el).dispatchEvent(new FocusEvent('focus'));
  await el.updateComplete;
  expect(tip.hasAttribute('hidden')).toBe(false);

  // Escape dismisses without moving focus
  press(el, 'Escape');
  await el.updateComplete;
  expect(tip.hasAttribute('hidden')).toBe(true);

  base(el).dispatchEvent(new FocusEvent('blur'));
  await el.updateComplete;

  // Hover opens after delay and persists while pointer moves onto .pop
  base(el).dispatchEvent(new Event('pointerenter'));
  await vi.advanceTimersByTimeAsync(200);
  await el.updateComplete;
  expect(tip.hasAttribute('hidden')).toBe(false);

  const pop = el.shadowRoot!.querySelector('.pop')!;
  const moveToPop = new Event('pointerleave');
  Object.defineProperty(moveToPop, 'relatedTarget', { value: tip });
  base(el).dispatchEvent(moveToPop);
  pop.dispatchEvent(new Event('pointerenter'));
  await el.updateComplete;
  expect(tip.hasAttribute('hidden')).toBe(false);

  pop.dispatchEvent(new Event('pointerleave'));
  await el.updateComplete;
  expect(tip.hasAttribute('hidden')).toBe(true);
});

test('COPY-A05-F08: showOnFocus false suppresses focus opening while keeping programmatic and hover open', async () => {
  vi.useFakeTimers();
  const el = await add((e) => {
    e.tooltip = 'Copy deployment key';
    e.showOnFocus = false;
    e.tooltipDelay = 0;
  });
  base(el).dispatchEvent(new FocusEvent('focus'));
  await el.updateComplete;
  expect(part(el, 'tooltip')?.hasAttribute('hidden')).toBe(true);

  el.showTooltip();
  await el.updateComplete;
  expect(part(el, 'tooltip')?.hasAttribute('hidden')).toBe(false);

  el.hideTooltip();
  await el.updateComplete;
  expect(part(el, 'tooltip')?.hasAttribute('hidden')).toBe(true);
});

// ---- COPY-A05-F09: High contrast and forced colours -----------------------

test('COPY-A05-F09: forced-colors and forced-preview use system colours and distinguish states without colour', async () => {
  const css = cssText();
  expect(css).toContain('@media (forced-colors: active)');
  expect(css).toContain('ButtonFace');
  expect(css).toContain('ButtonText');
  expect(css).toContain('Highlight');
  expect(css).toContain('GrayText');
  expect(css).toContain(':host([forced-preview])');

  const el = await add((e) => {
    e.forcedPreview = true;
  });
  expect(el.hasAttribute('forced-preview')).toBe(true);
  expect(part(el, 'copy-icon')).not.toBeNull();
  await el.copy();
  await el.updateComplete;
  expect(part(el, 'icon')).not.toBeNull();
});

// ---- COPY-A05-F10: Reduced motion -----------------------------------------

test('COPY-A05-F10: motion supports auto, reduce and full with prefers-reduced-motion media query', async () => {
  const css = cssText();
  expect(css).toContain('prefers-reduced-motion: reduce');
  expect(css).toContain(":host(:not([motion='full']))");
  expect(css).toContain(":host([motion='reduce'])");

  const el = await add((e) => {
    e.motion = 'reduce';
    e.animation = 'pulse';
  });
  expect(el.getAttribute('motion')).toBe('reduce');
  el.motion = 'full';
  await el.updateComplete;
  expect(el.getAttribute('motion')).toBe('full');

  el.setAttribute('motion', 'invalid');
  await el.updateComplete;
  expect(el.motion).toBe('auto');
});

// ---- COPY-A05-F11: Touch and magnification --------------------------------

test('COPY-A05-F11: touchTargets enforces 2.75rem minimum target and zoom-safe wrapping', async () => {
  const css = cssText();
  expect(css).toContain(':host([touch-targets]:not([inline]))');
  expect(css).toContain('2.75rem');
  expect(css).toContain('max-inline-size: 100%');
  expect(css).toContain('flex-wrap: wrap');
  expect(css).toContain('overflow-wrap: anywhere');

  const el = await add((e) => {
    e.touchTargets = true;
    e.size = 'lg';
  });
  expect(el.hasAttribute('touch-targets')).toBe(true);
  expect(el.getAttribute('size')).toBe('lg');
});

// ---- COPY-A05-F12: Descriptions of change over time -----------------------

test('COPY-A05-F12: describeChanges summarises deltas concisely, handles no-change and rapid updates, and announces politely', async () => {
  vi.useFakeTimers();
  const el = await add((e) => {
    e.label = 'Copy token';
    e.value = 'abc';
  });
  expect(el.describeChanges()).toBe('No changes since the last summary.');
  expect(el.changeSummary).toBe('No changes since the last summary.');

  el.label = 'Copy key';
  el.value = 'abcdefg';
  await el.copy();
  await el.updateComplete;

  const summary = el.describeChanges();
  expect(summary).toContain('renamed to Copy key');
  expect(summary).toContain('status changed from ready to copy to copied');
  expect(summary).toContain('content grew by 4 characters');
  expect(summary).toContain('copy count up by 1 from 0 to 1');
  expect(el.changeSummary).toBe(summary);

  await vi.advanceTimersByTimeAsync(150);
  await el.updateComplete;
  expect(part(el, 'announcer')?.textContent?.trim()).toBe(summary);

  // Rapid updates consolidate into one delta from previous baseline
  el.value = 'ab';
  el.value = 'a';
  await el.updateComplete;
  const rapid = el.describeChanges();
  expect(rapid).toContain('content shrank by 6 characters');
});
