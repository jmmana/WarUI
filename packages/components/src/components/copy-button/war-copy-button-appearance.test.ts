import { afterEach, beforeEach, expect, test, vi, type Mock } from 'vitest';
import { WarCopyButton } from './war-copy-button.js';
import { flipPlacement } from './copy-layout.js';
// Spanish is an explicit import: the copy-button texts in `es`.
import './locales/es.js';

let clipboard: { writeText: Mock<(text: string) => Promise<void>> };

beforeEach(() => {
  clipboard = { writeText: vi.fn(() => Promise.resolve()) };
});

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

async function add(
  setup: (el: WarCopyButton) => void = () => {},
  parent: HTMLElement = document.body,
) {
  const el = new WarCopyButton();
  el.clipboard = clipboard;
  el.value = 'hello world';
  setup(el);
  parent.append(el);
  await el.updateComplete;
  return el;
}

const part = (el: WarCopyButton, name: string) =>
  el.shadowRoot!.querySelector<HTMLElement>(`[part=${name}]`);
const base = (el: WarCopyButton) => part(el, 'base') as HTMLButtonElement;
const css = () =>
  (WarCopyButton.styles as unknown as { cssText: string }[])
    .map((s) => s.cssText)
    .join('\n');
const loose = (el: WarCopyButton, key: string, value: unknown) =>
  ((el as unknown as Record<string, unknown>)[key] = value);

// ---- F01 icon-only -------------------------------------------------------

test('COPY-A03-F01: icon-only shows the icon, names the button from label and hides the text', async () => {
  const el = await add((e) => {
    e.iconOnly = true;
    e.label = 'Copy API key';
  });
  expect(base(el).getAttribute('aria-label')).toBe('Copy API key');
  expect(part(el, 'copy-icon')?.getAttribute('aria-hidden')).toBe('true');
  expect(part(el, 'label')!.textContent.trim()).toBe('');
  expect(el.hasAttribute('icon-only')).toBe(true);
});

test('COPY-A03-F01: icon-only without a label falls back to the translated default name', async () => {
  const el = await add((e) => (e.iconOnly = true));
  expect(base(el).getAttribute('aria-label')).toBe('Copy');
  el.label = '   ';
  await el.updateComplete;
  expect(base(el).getAttribute('aria-label')).toBe('Copy');
});

test('COPY-A03-F01: hover shows the name tooltip after tooltip-delay, hides on leave and never enters the name', async () => {
  vi.useFakeTimers();
  const el = await add((e) => {
    e.iconOnly = true;
    e.label = 'Copy link';
    e.tooltipDelay = 300;
  });
  base(el).dispatchEvent(new Event('pointerenter'));
  await vi.advanceTimersByTimeAsync(299);
  await el.updateComplete;
  expect(part(el, 'tooltip')).toBeNull();
  await vi.advanceTimersByTimeAsync(1);
  await el.updateComplete;
  expect(part(el, 'tooltip')!.textContent.trim()).toBe('Copy link');
  expect(part(el, 'tooltip')!.getAttribute('aria-hidden')).toBe('true');
  expect(base(el).getAttribute('aria-label')).toBe('Copy link');
  base(el).dispatchEvent(new Event('pointerleave'));
  await el.updateComplete;
  expect(part(el, 'tooltip')).toBeNull();
});

test('COPY-A03-F01: keyboard focus shows the tooltip at once and Escape dismisses it without moving focus', async () => {
  const el = await add((e) => {
    e.iconOnly = true;
    e.label = 'Copy link';
  });
  base(el).focus();
  await el.updateComplete;
  expect(part(el, 'tooltip')!.textContent.trim()).toBe('Copy link');
  base(el).dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await el.updateComplete;
  expect(part(el, 'tooltip')).toBeNull();
  expect(el.shadowRoot!.activeElement).toBe(base(el));
});

test('COPY-A03-F01: touch pointers and labelled buttons never show the name tooltip', async () => {
  const el = await add((e) => {
    e.iconOnly = true;
    e.tooltipDelay = 0;
  });
  const touch = new Event('pointerenter');
  Object.defineProperty(touch, 'pointerType', { value: 'touch' });
  base(el).dispatchEvent(touch);
  await el.updateComplete;
  expect(part(el, 'tooltip')).toBeNull();
  el.iconOnly = false;
  await el.updateComplete;
  base(el).dispatchEvent(new Event('focus'));
  await el.updateComplete;
  expect(part(el, 'tooltip')).toBeNull();
});

test('COPY-A03-F01: sizes scale an icon-only button and invalid sizes fall back to md', async () => {
  const el = await add((e) => (e.iconOnly = true));
  for (const size of ['xs', 'sm', 'md', 'lg', 'xl'] as const) {
    el.size = size;
    await el.updateComplete;
    expect(el.getAttribute('size')).toBe(size);
  }
  loose(el, 'size', 'giant');
  await el.updateComplete;
  expect(el.size).toBe('md');
});

test('COPY-A03-F01: copying from an icon-only button still fires the events and announces', async () => {
  const el = await add((e) => (e.iconOnly = true));
  const success = vi.fn();
  el.addEventListener('war-copy-success', success);
  base(el).click();
  await vi.waitFor(() => expect(success).toHaveBeenCalledTimes(1));
  expect(clipboard.writeText).toHaveBeenCalledWith('hello world');
  await el.updateComplete;
  expect(
    el.shadowRoot!.querySelector('[role=status]')!.textContent.trim(),
  ).toBe('Copied');
});

// ---- F02 icon and label --------------------------------------------------

test('COPY-A03-F02: shows the default icon next to the label text and names the button from its content', async () => {
  const el = await add((e) => (e.label = 'Copy link'));
  expect(part(el, 'copy-icon')).not.toBeNull();
  expect(part(el, 'label')!.textContent.trim()).toBe('Copy link');
  expect(base(el).hasAttribute('aria-label')).toBe(false);
});

test('COPY-A03-F02: slotted text overrides label, and an empty label uses the translated default', async () => {
  const el = await add((e) => (e.label = '  '));
  expect(part(el, 'label')!.textContent.trim()).toBe('Copy');
  const slotted = await add((e) => {
    e.label = 'Ignored';
    e.textContent = 'Copy token';
  });
  expect(slotted.textContent).toBe('Copy token');
  expect(base(slotted).hasAttribute('aria-label')).toBe(false);
});

test('COPY-A03-F02: the default label is translated and no-icon removes the icon', async () => {
  const el = await add((e) => {
    e.setAttribute('lang', 'es');
    e.noIcon = true;
  });
  await vi.waitFor(async () => {
    await el.updateComplete;
    expect(part(el, 'label')!.textContent.trim()).toBe('Copiar');
  });
  expect(part(el, 'copy-icon')).toBeNull();
});

test('COPY-A03-F02: long labels are rendered as text and may wrap', async () => {
  const long =
    'Copy the complete connection string for the production database '
      .repeat(3)
      .trim();
  const el = await add((e) => (e.label = long));
  expect(part(el, 'label')!.textContent.trim()).toBe(long);
  expect(css()).toContain('overflow-wrap: anywhere');
});

test('COPY-A03-F02: a label with markup is text, not HTML', async () => {
  const el = await add((e) => (e.label = '<img src=x onerror=alert(1)>'));
  expect(part(el, 'label')!.querySelector('img')).toBeNull();
  expect(part(el, 'label')!.textContent.trim()).toBe(
    '<img src=x onerror=alert(1)>',
  );
});

// ---- F03 variants and sizes ---------------------------------------------

test('COPY-A03-F03: variant maps filled, outlined and ghost onto the style hooks', async () => {
  const el = await add((e) => (e.variant = 'outlined'));
  expect(el.getAttribute('variant')).toBe('outlined');
  expect(el.appearance).toBe('outlined');
  el.variant = 'ghost';
  await el.updateComplete;
  expect(el.getAttribute('variant')).toBe('ghost');
  expect(el.appearance).toBeUndefined();
  expect(css()).toContain(
    ":host([variant='ghost'][tone='danger']) { --war-copy-button-fill: transparent; --war-copy-button-text: var(--war-color-danger); --war-copy-button-stroke: transparent; }",
  );
  el.variant = 'filled';
  await el.updateComplete;
  expect(el.appearance).toBeUndefined();
});

test('COPY-A03-F03: an invalid variant is dropped and variant wins over appearance', async () => {
  const el = await add((e) => loose(e, 'variant', 'neon'));
  expect(el.variant).toBeUndefined();
  expect(el.hasAttribute('variant')).toBe(false);
  const both = await add((e) => {
    e.appearance = 'soft';
    e.variant = 'outlined';
  });
  expect(both.appearance).toBe('outlined');
});

test('COPY-A03-F03: forced-colours and touch rules keep the button visible and reachable', () => {
  expect(css()).toContain('@media (forced-colors: active)');
  expect(css()).toContain('border-color: ButtonText');
  expect(css()).toContain('@media (pointer: coarse)');
  expect(css()).toContain('min-inline-size: 44px');
});

test('COPY-A03-F03: variants stay a native focusable button with the same name', async () => {
  const el = await add((e) => {
    e.variant = 'ghost';
    e.tone = 'danger';
  });
  expect(base(el).tagName).toBe('BUTTON');
  expect(base(el).disabled).toBe(false);
  expect(part(el, 'label')!.textContent.trim()).toBe('Copy');
});

// ---- F04 inline ---------------------------------------------------------

test('COPY-A03-F04: inline reflects and the style hooks inherit font size and align to the baseline', async () => {
  const el = await add((e) => (e.inline = true));
  expect(el.hasAttribute('inline')).toBe(true);
  const styles = css();
  expect(styles).toContain(":host([inline][size]) [part='base']");
  expect(styles).toContain('font-size: inherit');
  expect(styles).toContain('vertical-align: baseline');
  el.inline = false;
  await el.updateComplete;
  expect(el.hasAttribute('inline')).toBe(false);
});

test('COPY-A03-F04: inline keeps copying and the accessible name', async () => {
  const p = document.createElement('p');
  p.textContent = 'Key: abc123 ';
  document.body.append(p);
  const el = await add((e) => {
    e.inline = true;
    e.iconOnly = true;
    e.value = 'abc123';
    e.label = 'Copy API key';
  }, p);
  const result = await el.copy();
  expect(result).toMatchObject({ ok: true, text: 'abc123' });
  expect(base(el).getAttribute('aria-label')).toBe('Copy API key');
});

test('COPY-A03-F04: inline waives the touch target minimum so lines are not stretched', () => {
  expect(css()).toContain(":host(:not([inline])) [part='base']");
});

// ---- F05 adornment ------------------------------------------------------

test('COPY-A03-F05: adornment pads the end of the target input by the button width plus the gap', async () => {
  const input = document.createElement('input');
  input.id = 'token';
  document.body.append(input);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 31.2,
  } as DOMRect);
  const el = await add((e) => {
    e.adornment = true;
    e.for = input;
  });
  expect(input.style.paddingInlineEnd).toBe('40px');
  el.adornment = false;
  await el.updateComplete;
  expect(input.style.paddingInlineEnd).toBe('');
});

test('COPY-A03-F05: the previous padding is restored when the button is removed', async () => {
  const input = document.createElement('input');
  input.style.paddingInlineEnd = '3px';
  document.body.append(input);
  const el = await add((e) => {
    e.adornment = true;
    e.for = input;
  });
  expect(input.style.paddingInlineEnd).toBe('8px');
  el.remove();
  expect(input.style.paddingInlineEnd).toBe('3px');
});

test('COPY-A03-F05: an unresolved or invalid for target leaves the layout alone and does not throw', async () => {
  const el = await add((e) => {
    e.adornment = true;
    e.for = '#missing';
  });
  expect(el.hasAttribute('adornment')).toBe(true);
  el.for = '###';
  await el.updateComplete;
  expect(el.isConnected).toBe(true);
});

test('COPY-A03-F05: masked inputs keep the password block while the adornment pads them', async () => {
  const input = document.createElement('input');
  input.type = 'password';
  input.value = 'secret';
  document.body.append(input);
  const el = await add((e) => {
    e.adornment = true;
    e.for = input;
  });
  expect(input.style.paddingInlineEnd).toBe('8px');
  expect(await el.copy()).toMatchObject({ ok: false, reason: 'blocked' });
  expect(clipboard.writeText).not.toHaveBeenCalled();
});

// ---- F06 overlay and F12 reveal ----------------------------------------

function box() {
  const parent = document.createElement('pre');
  parent.tabIndex = -1;
  document.body.append(parent);
  return parent;
}

test('COPY-A03-F06: the overlay appears while the parent is hovered and hides again', async () => {
  const parent = box();
  const el = await add((e) => (e.overlay = true), parent);
  expect(el.hasAttribute('data-revealed')).toBe(false);
  parent.dispatchEvent(new Event('pointerenter'));
  await el.updateComplete;
  expect(el.hasAttribute('data-revealed')).toBe(true);
  parent.dispatchEvent(new Event('pointerleave'));
  await el.updateComplete;
  expect(el.hasAttribute('data-revealed')).toBe(false);
});

test('COPY-A03-F06: focus inside the parent reveals the overlay and leaving the parent hides it', async () => {
  const parent = box();
  const el = await add((e) => (e.overlay = true), parent);
  parent.dispatchEvent(new FocusEvent('focusin'));
  await el.updateComplete;
  expect(el.hasAttribute('data-revealed')).toBe(true);
  parent.dispatchEvent(
    new FocusEvent('focusout', { relatedTarget: document.body }),
  );
  await el.updateComplete;
  expect(el.hasAttribute('data-revealed')).toBe(false);
  parent.dispatchEvent(new FocusEvent('focusin'));
  parent.dispatchEvent(new FocusEvent('focusout', { relatedTarget: el }));
  await el.updateComplete;
  expect(el.hasAttribute('data-revealed')).toBe(true);
});

test('COPY-A03-F06: touch devices, focus and print are covered by the style rules and the button stays focusable', async () => {
  const parent = box();
  const el = await add((e) => (e.overlay = true), parent);
  const styles = css();
  expect(styles).toContain('@media (hover: none)');
  expect(styles).toContain('opacity: 1 !important');
  expect(styles).toContain(
    ':host([overlay]:not([data-revealed]):not(:focus-within))',
  );
  expect(base(el).disabled).toBe(false);
  expect(base(el).tabIndex).toBe(0);
});

test('COPY-A03-F06: a revealed overlay stays visible while feedback is showing', async () => {
  const parent = box();
  const el = await add((e) => (e.overlay = true), parent);
  await el.copy();
  await el.updateComplete;
  expect(el.state).toBe('success');
  expect(el.hasAttribute('data-revealed')).toBe(true);
});

test('COPY-A03-F06: removing the overlay attribute stops listening to the parent', async () => {
  const parent = box();
  const el = await add((e) => (e.overlay = true), parent);
  el.overlay = false;
  await el.updateComplete;
  parent.dispatchEvent(new Event('pointerenter'));
  await el.updateComplete;
  expect(el.hasAttribute('data-revealed')).toBe(false);
});

test('COPY-A03-F12: reveal-on-hover follows parent hover and focus without moving focus', async () => {
  const parent = box();
  const el = await add((e) => (e.revealOnHover = true), parent);
  expect(el.hasAttribute('reveal-on-hover')).toBe(true);
  expect(el.hasAttribute('data-revealed')).toBe(false);
  parent.dispatchEvent(new Event('pointerenter'));
  await el.updateComplete;
  expect(el.hasAttribute('data-revealed')).toBe(true);
  expect(el.shadowRoot!.activeElement).toBeNull();
  parent.dispatchEvent(new Event('pointerleave'));
  await el.updateComplete;
  expect(el.hasAttribute('data-revealed')).toBe(false);
});

test('COPY-A03-F12: the hidden button keeps keyboard access, shows on touch and hides in print', async () => {
  const parent = box();
  const el = await add((e) => (e.revealOnHover = true), parent);
  const styles = css();
  expect(styles).toContain(
    ':host([reveal-on-hover]:not([data-revealed]):not(:focus-within))',
  );
  expect(styles).toContain('@media (hover: none)');
  expect(styles).toContain('@media print');
  expect(base(el).hasAttribute('hidden')).toBe(false);
  expect(base(el).disabled).toBe(false);
});

test('COPY-A03-F12: works inside a shadow root by watching its host', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const root = host.attachShadow({ mode: 'open' });
  const el = new WarCopyButton();
  el.revealOnHover = true;
  root.append(el);
  await el.updateComplete;
  host.dispatchEvent(new Event('pointerenter'));
  await el.updateComplete;
  expect(el.hasAttribute('data-revealed')).toBe(true);
});

test('COPY-A03-F12: without a parent nothing is listened to and the button stays hidden by style only', async () => {
  const el = new WarCopyButton();
  el.revealOnHover = true;
  document.body.append(el);
  await el.updateComplete;
  expect(el.hasAttribute('data-revealed')).toBe(false);
  el.remove();
});

// ---- F07 cards and lists -------------------------------------------------

test('COPY-A03-F07: xs to xl sizes reflect and keep the icon, label and copy behaviour', async () => {
  const li = document.createElement('li');
  document.body.append(li);
  for (const size of ['xs', 'xl'] as const) {
    const el = await add((e) => (e.size = size), li);
    expect(el.getAttribute('size')).toBe(size);
    expect(await el.copy()).toMatchObject({ ok: true });
  }
  expect(css()).toContain(":host([size='xs']) [part='base']");
  expect(css()).toContain(":host([size='xl']) [part='base']");
});

test('COPY-A03-F07: invalid sizes fall back to md and dense rows can use xs', async () => {
  const el = await add((e) => loose(e, 'size', 42));
  expect(el.size).toBe('md');
  el.setAttribute('size', 'xs');
  await el.updateComplete;
  expect(el.size).toBe('xs');
});

test('COPY-A03-F07: overflow is contained: the label can shrink and break inside the row', async () => {
  const el = await add();
  expect(css()).toContain('min-inline-size: 0');
  expect(css()).toContain('overflow-wrap: anywhere');
  expect(el.shadowRoot!.querySelector('[part=base]')).not.toBeNull();
});

// ---- F08 custom icons and slots -----------------------------------------

test('COPY-A03-F08: a start slot replaces the default icon and survives re-rendering', async () => {
  const el = await add((e) => {
    const icon = document.createElement('span');
    icon.slot = 'start';
    icon.textContent = '*';
    e.append(icon);
  });
  const slot =
    el.shadowRoot!.querySelector<HTMLSlotElement>('slot[name=start]')!;
  expect(slot.assignedElements()).toHaveLength(1);
  expect(slot.assignedElements()[0]!.textContent).toBe('*');
  expect(part(el, 'copy-icon')).not.toBeNull(); // fallback content, shadowed by the assignment
});

test('COPY-A03-F08: the success slot shows after a copy and the error slot after a failure', async () => {
  const ok = document.createElement('i');
  ok.slot = 'success';
  const bad = document.createElement('b');
  bad.slot = 'error';
  const el = await add((e) => e.append(ok, bad));
  expect(el.shadowRoot!.querySelector('slot[name=success]')).toBeNull();
  expect(el.shadowRoot!.querySelector('slot[name=error]')).toBeNull();
  await el.copy();
  await el.updateComplete;
  expect(
    el
      .shadowRoot!.querySelector<HTMLSlotElement>('slot[name=success]')!
      .assignedElements()[0],
  ).toBe(ok);
  el.reset();
  clipboard.writeText.mockRejectedValue(
    Object.assign(new Error('x'), { name: 'NotAllowedError' }),
  );
  Object.defineProperty(document, 'execCommand', {
    value: vi.fn(() => false),
    configurable: true,
  });
  el.noManualFallback = true;
  await el.copy();
  await el.updateComplete;
  expect(el.state).toBe('error');
  expect(
    el
      .shadowRoot!.querySelector<HTMLSlotElement>('slot[name=error]')!
      .assignedElements()[0],
  ).toBe(bad);
});

test('COPY-A03-F08: missing slots fall back to built-in icons that are hidden from assistive technology', async () => {
  const el = await add();
  expect(part(el, 'copy-icon')!.getAttribute('aria-hidden')).toBe('true');
  await el.copy();
  await el.updateComplete;
  expect(part(el, 'icon')!.getAttribute('aria-hidden')).toBe('true');
  expect(part(el, 'icon')!.querySelector('svg')).not.toBeNull();
  el.reset();
  clipboard.writeText.mockRejectedValue(
    Object.assign(new Error('x'), { name: 'NotAllowedError' }),
  );
  Object.defineProperty(document, 'execCommand', {
    value: vi.fn(() => false),
    configurable: true,
  });
  el.noManualFallback = true;
  await el.copy();
  await el.updateComplete;
  expect(part(el, 'error-icon')!.getAttribute('aria-hidden')).toBe('true');
  expect(part(el, 'error-icon')!.querySelector('svg')).not.toBeNull();
});

// ---- F09 tooltip placement ----------------------------------------------

test('COPY-A03-F09: flipPlacement keeps a placement that fits and flips the four overflow cases', () => {
  const viewport = { width: 100, height: 100 };
  const fits = { top: 10, left: 10, right: 50, bottom: 50 };
  for (const p of ['top', 'bottom', 'start', 'end'] as const)
    expect(flipPlacement(p, fits, viewport, false)).toBe(p);
  expect(flipPlacement('top', { ...fits, top: -4 }, viewport, false)).toBe(
    'bottom',
  );
  expect(
    flipPlacement('bottom', { ...fits, bottom: 104 }, viewport, false),
  ).toBe('top');
  expect(flipPlacement('start', { ...fits, left: -4 }, viewport, false)).toBe(
    'end',
  );
  expect(flipPlacement('end', { ...fits, right: 104 }, viewport, false)).toBe(
    'start',
  );
});

test('COPY-A03-F09: in right-to-left, start is the right edge', () => {
  const viewport = { width: 100, height: 100 };
  const fits = { top: 10, left: 10, right: 50, bottom: 50 };
  expect(flipPlacement('start', { ...fits, right: 104 }, viewport, true)).toBe(
    'end',
  );
  expect(flipPlacement('start', { ...fits, left: -4 }, viewport, true)).toBe(
    'start',
  );
  expect(flipPlacement('end', { ...fits, left: -4 }, viewport, true)).toBe(
    'start',
  );
});

test('COPY-A03-F09: tooltip-placement positions the tooltip and invalid values fall back to bottom', async () => {
  const el = await add((e) => {
    e.iconOnly = true;
    e.tooltipDelay = 0;
    e.tooltipPlacement = 'top';
  });
  base(el).dispatchEvent(new Event('focus'));
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.pop')!.className).toBe('pop top');
  el.tooltipPlacement = 'end';
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.pop')!.className).toBe('pop end');
  loose(el, 'tooltipPlacement', 'diagonal');
  await el.updateComplete;
  expect(el.tooltipPlacement).toBe('bottom');
  expect(el.shadowRoot!.querySelector('.pop')!.className).toBe('pop bottom');
});

test('COPY-A03-F09: a tooltip that leaves the viewport flips to the opposite side', async () => {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({
    top: -20,
    left: 0,
    right: 40,
    bottom: 5,
    width: 40,
    height: 25,
  } as DOMRect);
  const el = await add((e) => {
    e.iconOnly = true;
    e.tooltipPlacement = 'top';
  });
  base(el).dispatchEvent(new Event('focus'));
  await vi.waitFor(async () => {
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector('.pop')!.className).toBe('pop bottom');
  });
});

test('COPY-A03-F09: the success message uses the same placement and the delay only affects hover', async () => {
  vi.useFakeTimers();
  const el = await add((e) => {
    e.tooltipPlacement = 'start';
    e.tooltipDelay = 5000;
  });
  await el.copy();
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.pop')!.className).toBe('pop start');
  expect(part(el, 'tooltip')!.textContent.trim()).toBe('Copied');
});

test('COPY-A03-F09: a negative or invalid delay shows the tooltip at once on hover', async () => {
  vi.useFakeTimers();
  const el = await add((e) => {
    e.iconOnly = true;
    e.tooltipDelay = -50;
  });
  base(el).dispatchEvent(new Event('pointerenter'));
  await el.updateComplete;
  expect(part(el, 'tooltip')).not.toBeNull();
});

// ---- F10 shape ----------------------------------------------------------

test('COPY-A03-F10: shape accepts the shared shapes and reflects them', async () => {
  const el = await add();
  for (const shape of ['circle', 'rounded', 'square', 'pill'] as const) {
    el.shape = shape;
    await el.updateComplete;
    expect(el.getAttribute('shape')).toBe(shape);
  }
});

test('COPY-A03-F10: an invalid shape is dropped and styles use tokens and the radius custom property', async () => {
  const el = await add((e) => loose(e, 'shape', 'blob'));
  expect(el.shape).toBeUndefined();
  expect(el.hasAttribute('shape')).toBe(false);
  expect(css()).toContain(
    'var(--war-copy-button-radius, var(--war-radius-md))',
  );
  expect(css()).toContain(":host([shape='square'])");
  expect(css()).toContain('aspect-ratio: 1');
});

test('COPY-A03-F10: a circle with a label stays usable and touch targets keep 44px', async () => {
  const el = await add((e) => {
    e.shape = 'circle';
    e.label = 'Copy';
  });
  expect(base(el).tagName).toBe('BUTTON');
  expect(css()).toContain(":host([shape='circle'][icon-only]) [part='base']");
  expect(css()).toContain('min-block-size: 44px');
});

// ---- F11 hint -----------------------------------------------------------

test('COPY-A03-F11: hint renders as hidden secondary text that describes the button but is not its name', async () => {
  const el = await add((e) => {
    e.iconOnly = true;
    e.label = 'Copy link';
    e.hint = ' Ctrl+C ';
  });
  expect(part(el, 'hint')!.textContent.trim()).toBe('Ctrl+C');
  expect(part(el, 'hint')!.getAttribute('aria-hidden')).toBe('true');
  expect(base(el).getAttribute('aria-describedby')).toBe('hint');
  expect(base(el).getAttribute('aria-label')).toBe('Copy link');
});

test('COPY-A03-F11: with a visible label the hint is still excluded from the name by aria-hidden', async () => {
  const el = await add((e) => (e.hint = 'Ctrl+C'));
  expect(part(el, 'hint')!.getAttribute('aria-hidden')).toBe('true');
  expect(part(el, 'label')!.textContent.trim()).toBe('Copy');
});

test('COPY-A03-F11: an empty hint renders nothing and a long hint is cut by style, not by content', async () => {
  const el = await add((e) => (e.hint = '   '));
  expect(part(el, 'hint')).toBeNull();
  expect(base(el).hasAttribute('aria-describedby')).toBe(false);
  el.hint = 'Ctrl+Shift+Alt+C on every platform';
  await el.updateComplete;
  expect(part(el, 'hint')!.textContent.trim()).toBe(
    'Ctrl+Shift+Alt+C on every platform',
  );
  expect(css()).toContain('text-overflow: ellipsis');
  expect(css()).toContain('--war-copy-button-hint-max-size, 8ch');
});

test('COPY-A03-F11: the hint is text, and shares aria-describedby with the disabled reason', async () => {
  const el = await add((e) => {
    e.hint = '<b>x</b>';
    e.disabledReason = 'Not allowed';
    e.softDisabled = true;
  });
  expect(part(el, 'hint')!.querySelector('b')).toBeNull();
  expect(base(el).getAttribute('aria-describedby')).toBe('reason hint');
});

test('COPY-A03-F11: the hint does not change the copied text or the live announcement', async () => {
  const el = await add((e) => (e.hint = 'Ctrl+C'));
  const result = await el.copy();
  await el.updateComplete;
  expect(result).toMatchObject({ ok: true, text: 'hello world' });
  expect(
    el.shadowRoot!.querySelector('[role=status]')!.textContent.trim(),
  ).toBe('Copied');
});
