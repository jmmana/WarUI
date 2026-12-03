import { afterEach, expect, test, vi } from 'vitest';
import { WarChip, safeUrl } from './war-chip.js';

async function add(
  attributes: Record<string, string> = {},
  html = '',
  parent: HTMLElement = document.body,
): Promise<WarChip> {
  const chip = new WarChip();
  for (const [name, value] of Object.entries(attributes))
    chip.setAttribute(name, value);
  chip.innerHTML = html;
  parent.append(chip);
  await chip.updateComplete;
  return chip;
}

function part<T extends HTMLElement = HTMLElement>(
  chip: WarChip,
  name: string,
): T | null {
  return chip.shadowRoot?.querySelector<T>(`[part="${name}"]`) ?? null;
}

function detailOf(handler: ReturnType<typeof vi.fn>): unknown {
  return (handler.mock.calls[0]?.[0] as CustomEvent).detail;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('F01 shows the label with a full-text tooltip and truncation styles', async () => {
  const chip = await add({ label: 'A very long label that gets truncated' });
  const label = part(chip, 'label');
  expect(label?.textContent).toContain('A very long label');
  expect(label?.getAttribute('title')).toBe(
    'A very long label that gets truncated',
  );
  expect(part(chip, 'control')?.tagName).toBe('SPAN');
});

test('F01 handles empty and non-string input safely', async () => {
  const chip = await add();
  expect(part(chip, 'label')?.textContent?.trim()).toBe('');
  expect(part(chip, 'label')?.hasAttribute('title')).toBe(false);
  chip.label = 'Done';
  await chip.updateComplete;
  expect(part(chip, 'label')?.getAttribute('title')).toBe('Done');
});

test('F02 renders the avatar image, falls back to the initial and ignores unsafe URLs', async () => {
  const chip = await add({
    label: 'Ada',
    avatar: 'https://example.test/a.png',
  });
  const img = part(chip, 'avatar')?.querySelector('img');
  expect(img?.getAttribute('src')).toBe('https://example.test/a.png');
  expect(img?.getAttribute('alt')).toBe('');
  img?.dispatchEvent(new Event('error'));
  await chip.updateComplete;
  expect(part(chip, 'avatar')?.querySelector('img')).toBeNull();
  expect(part(chip, 'avatar')?.textContent).toContain('A');
  chip.avatar = 'javascript:alert(1)';
  await chip.updateComplete;
  expect(part(chip, 'avatar')?.querySelector('img')).toBeNull();
});

test('F02 offers optional icon and avatar slots', async () => {
  const chip = await add(
    { label: 'Tag' },
    '<span slot="icon">i</span><span slot="avatar">a</span>',
  );
  expect(part(chip, 'icon')?.querySelector('slot[name="icon"]')).not.toBeNull();
  expect(
    part(chip, 'avatar')?.querySelector('slot[name="avatar"]'),
  ).not.toBeNull();
});

test('F03 shows a trailing slot and a capped count', async () => {
  const chip = await add(
    { label: 'Inbox', count: '7' },
    '<b slot="trailing">!</b>',
  );
  expect(part(chip, 'count')?.textContent).toBe('7');
  expect(
    part(chip, 'trailing')?.querySelector('slot[name="trailing"]'),
  ).not.toBeNull();
  chip.count = 1500;
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent).toBe('99+');
  expect(part(chip, 'count')?.getAttribute('title')).toBe('1,500 items');
  chip.countMax = 9999;
  await chip.updateComplete;
  expect(part(chip, 'count')?.textContent).toBe('1,500');
});

test('F03 ignores invalid counts and can be hidden', async () => {
  const chip = await add({ label: 'x', count: 'abc' });
  expect(chip.count).toBeUndefined();
  expect(part(chip, 'count')).toBeNull();
  chip.count = -3;
  await chip.updateComplete;
  expect(part(chip, 'count')).toBeNull();
  chip.hidden = true;
  expect(chip.hasAttribute('hidden')).toBe(true);
});

test('F04 clickable chips are buttons that emit war-click', async () => {
  const chip = await add({ label: 'Go', clickable: '' });
  const control = part<HTMLButtonElement>(chip, 'control');
  expect(control?.tagName).toBe('BUTTON');
  const handler = vi.fn();
  chip.addEventListener('war-click', handler);
  const native = vi.fn();
  chip.addEventListener('click', native);
  control?.click();
  expect(handler).toHaveBeenCalledOnce();
  expect(native).toHaveBeenCalledOnce();
  expect(detailOf(handler)).toEqual({
    variant: 'default',
    value: 'Go',
  });
});

test('F04 a cancelable war-click can be prevented', async () => {
  const chip = await add({ label: 'Go', clickable: '' });
  chip.addEventListener('war-click', (event) => event.preventDefault());
  const event = new MouseEvent('click', { bubbles: true, cancelable: true });
  part(chip, 'control')?.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
});

test('F04 disabled chips ignore clicks', async () => {
  const chip = await add({ label: 'Go', clickable: '', disabled: '' });
  const handler = vi.fn();
  const native = vi.fn();
  chip.addEventListener('war-click', handler);
  chip.addEventListener('click', native);
  part(chip, 'control')?.click();
  part(chip, 'base')?.click();
  expect(handler).not.toHaveBeenCalled();
  expect(native).not.toHaveBeenCalled();
  expect(part<HTMLButtonElement>(chip, 'control')?.disabled).toBe(true);
});

test('F04 non-interactive chips are not buttons or focusable', async () => {
  const chip = await add({ label: 'Plain' });
  expect(chip.shadowRoot?.querySelector('button')).toBeNull();
  expect(chip.shadowRoot?.querySelector('a')).toBeNull();
});

test('F05 renders a link with safe attributes and marks external links', async () => {
  const chip = await add({
    label: 'Docs',
    href: 'https://example.test/docs',
    target: '_blank',
  });
  const link = part<HTMLAnchorElement>(chip, 'control');
  expect(link?.tagName).toBe('A');
  expect(link?.getAttribute('href')).toBe('https://example.test/docs');
  expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
  expect(link?.hasAttribute('data-external')).toBe(true);
  expect(link?.textContent).toContain('external link');
});

test('F05 internal links are not marked and disabled links lose the href', async () => {
  const chip = await add({ label: 'Home', href: '/home' });
  expect(part(chip, 'control')?.hasAttribute('data-external')).toBe(false);
  chip.disabled = true;
  await chip.updateComplete;
  const link = part(chip, 'control');
  expect(link?.hasAttribute('href')).toBe(false);
  expect(link?.getAttribute('aria-disabled')).toBe('true');
  expect(link?.getAttribute('tabindex')).toBe('-1');
  const event = new MouseEvent('click', { bubbles: true, cancelable: true });
  link?.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(true);
});

test('F05 rejects unsafe URLs and does not intercept modifier clicks', async () => {
  expect(safeUrl('javascript:alert(1)')).toBeUndefined();
  expect(safeUrl('data:text/html,x')).toBeUndefined();
  expect(safeUrl('')).toBeUndefined();
  expect(safeUrl(42)).toBeUndefined();
  expect(safeUrl('#top')).toBe('#top');
  const bad = await add({ label: 'Bad', href: 'javascript:alert(1)' });
  expect(bad.shadowRoot?.querySelector('a')).toBeNull();
  const chip = await add({ label: 'Link', href: '/x' });
  const event = new MouseEvent('click', {
    bubbles: true,
    cancelable: true,
    ctrlKey: true,
  });
  part(chip, 'control')?.dispatchEvent(event);
  expect(event.defaultPrevented).toBe(false);
});

test('F06 selectable chips toggle selected and expose the value', async () => {
  const chip = await add({ label: 'Urgent', selectable: '', value: 'u' });
  const control = part<HTMLButtonElement>(chip, 'control');
  expect(control?.getAttribute('aria-pressed')).toBe('false');
  const change = vi.fn();
  chip.addEventListener('war-change', change);
  control?.click();
  await chip.updateComplete;
  expect(chip.selected).toBe(true);
  expect(chip.hasAttribute('selected')).toBe(true);
  expect(part(chip, 'control')?.getAttribute('aria-pressed')).toBe('true');
  expect(detailOf(change)).toEqual({
    selected: true,
    value: 'u',
  });
  control?.click();
  control?.click();
  expect(chip.selected).toBe(true);
  expect(change).toHaveBeenCalledTimes(3);
});

test('F06 honours the initial state, disabled and a cancelled change', async () => {
  const chip = await add({ label: 'On', selectable: '', selected: '' });
  expect(chip.selected).toBe(true);
  chip.addEventListener('war-change', (event) => event.preventDefault());
  part(chip, 'control')?.click();
  expect(chip.selected).toBe(true);
  const off = await add({ label: 'Off', selectable: '', disabled: '' });
  part(off, 'control')?.click();
  expect(off.selected).toBe(false);
});

test('F07 filter chips show a check without shifting the layout', async () => {
  const chip = await add({ label: 'Filter', variant: 'filter' });
  const check = part(chip, 'check');
  expect(check).not.toBeNull();
  expect(check?.hasAttribute('data-hidden')).toBe(true);
  part(chip, 'control')?.click();
  await chip.updateComplete;
  expect(chip.selected).toBe(true);
  expect(part(chip, 'check')?.hasAttribute('data-hidden')).toBe(false);
  expect(part(chip, 'check')).toBe(check);
  expect(part(chip, 'control')?.getAttribute('aria-pressed')).toBe('true');
});

test('F07 disabled filter chips do not toggle', async () => {
  const chip = await add({ label: 'Filter', variant: 'filter', disabled: '' });
  part(chip, 'control')?.click();
  expect(chip.selected).toBe(false);
});

test('F08 choice chips deselect their peers and expose the value', async () => {
  const host = document.createElement('div');
  document.body.append(host);
  const a = await add({ label: 'S', variant: 'choice', value: 's' }, '', host);
  const b = await add({ label: 'M', variant: 'choice', value: 'm' }, '', host);
  expect(part(a, 'control')?.getAttribute('role')).toBe('radio');
  part(a, 'control')?.click();
  await a.updateComplete;
  expect(a.selected).toBe(true);
  expect(part(a, 'control')?.getAttribute('aria-checked')).toBe('true');
  part(b, 'control')?.click();
  await b.updateComplete;
  expect(b.selected).toBe(true);
  expect(a.selected).toBe(false);
});

test('F08 named groups, none selected and required choices', async () => {
  const a = await add({ label: 'S', variant: 'choice', name: 'size' });
  const b = await add({ label: 'M', variant: 'choice', name: 'size' });
  expect(a.selected || b.selected).toBe(false);
  part(a, 'control')?.click();
  part(b, 'control')?.click();
  expect(a.selected).toBe(false);
  expect(b.selected).toBe(true);
  b.required = true;
  await b.updateComplete;
  part(b, 'control')?.click();
  expect(b.selected).toBe(true);
  b.required = false;
  await b.updateComplete;
  part(b, 'control')?.click();
  expect(b.selected).toBe(false);
  const off = await add({
    label: 'L',
    variant: 'choice',
    name: 'size',
    disabled: '',
  });
  part(off, 'control')?.click();
  expect(off.selected).toBe(false);
});

test('F09 input chips emit war-remove from the button and the keyboard', async () => {
  const chip = await add({ label: 'ada@example.test', variant: 'input' });
  const remove = part<HTMLButtonElement>(chip, 'remove');
  expect(remove?.getAttribute('aria-label')).toBe('Remove ada@example.test');
  const handler = vi.fn();
  chip.addEventListener('war-remove', handler);
  remove?.click();
  expect(handler).toHaveBeenCalledOnce();
  expect(detailOf(handler)).toEqual({
    value: 'ada@example.test',
    label: 'ada@example.test',
  });
  part(chip, 'base')?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }),
  );
  expect(handler).toHaveBeenCalledTimes(2);
});

test('F09 validates the value, ignores malformed patterns and blocks disabled removal', async () => {
  const chip = await add({
    label: 'not-an-email',
    variant: 'input',
    pattern: '^[^@\\s]+@[^@\\s]+$',
  });
  expect(chip.isInvalid).toBe(true);
  expect(chip.hasAttribute('data-invalid')).toBe(true);
  expect(part(chip, 'control')?.getAttribute('aria-invalid')).toBe('true');
  chip.label = 'ada@example.test';
  await chip.updateComplete;
  expect(chip.isInvalid).toBe(false);
  expect(chip.hasAttribute('data-invalid')).toBe(false);
  chip.pattern = '([';
  await chip.updateComplete;
  expect(chip.isInvalid).toBe(false);
  chip.invalid = true;
  await chip.updateComplete;
  expect(chip.isInvalid).toBe(true);
  chip.disabled = true;
  await chip.updateComplete;
  const handler = vi.fn();
  chip.addEventListener('war-remove', handler);
  part(chip, 'base')?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }),
  );
  expect(handler).not.toHaveBeenCalled();
});

test('F10 status chips show a glyph and text, not colour alone', async () => {
  const chip = await add({ status: 'failed' });
  expect(part(chip, 'status')?.textContent).toBe('✕');
  expect(part(chip, 'status')?.getAttribute('aria-hidden')).toBe('true');
  expect(part(chip, 'label')?.textContent).toContain('failed');
  chip.label = 'Deploy';
  await chip.updateComplete;
  expect(part(chip, 'label')?.querySelector('.sr-only')?.textContent).toContain(
    'failed',
  );
});

test('F10 ignores unknown statuses', async () => {
  const chip = await add({ label: 'x', status: 'bogus' });
  expect(chip.status).toBeUndefined();
  expect(part(chip, 'status')).toBeNull();
});

test('F11 suggestion chips emit war-suggest with the value', async () => {
  const chip = await add({
    label: 'Try this',
    variant: 'suggestion',
    value: 'v',
  });
  expect(part(chip, 'control')?.tagName).toBe('BUTTON');
  const handler = vi.fn();
  chip.addEventListener('war-suggest', handler);
  part(chip, 'control')?.click();
  expect(detailOf(handler)).toEqual({ value: 'v' });
  const off = await add({ label: 'No', variant: 'suggestion', disabled: '' });
  const none = vi.fn();
  off.addEventListener('war-suggest', none);
  part(off, 'control')?.click();
  expect(none).not.toHaveBeenCalled();
});

test('F12 supports rich content with a secondary slot', async () => {
  const chip = await add(
    { label: 'Ada' },
    '<b>Pro</b><span slot="secondary">Admin</span>',
  );
  expect(part(chip, 'content')).not.toBeNull();
  expect(part(chip, 'label')?.querySelector('slot:not([name])')).not.toBeNull();
  expect(
    part(chip, 'secondary')?.querySelector('slot[name="secondary"]'),
  ).not.toBeNull();
});

test('invalid enum values fall back to safe defaults', async () => {
  const chip = await add({
    variant: 'weird',
    size: 'huge',
    tone: 'nope',
    appearance: 'nope',
  });
  expect(chip.variant).toBe('default');
  expect(chip.size).toBe('md');
  expect(chip.tone).toBeUndefined();
  expect(chip.appearance).toBeUndefined();
});

test('warns in development when an interactive chip has no name', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  WarChip.development = true;
  try {
    await add({ clickable: '' });
  } finally {
    WarChip.development = false;
  }
  expect(warn).toHaveBeenCalledOnce();
});

test('registers the war-chip element', () => {
  expect(customElements.get('war-chip')).toBe(WarChip);
});

const chipCss = (): string =>
  [WarChip.styles]
    .flat(Infinity as 1)
    .map(String)
    .join('\n');

test('A03-F01 offers every semantic tone as tokens, reflects it and ignores invalid tones', async () => {
  const css = chipCss();
  for (const tone of [
    'primary',
    'neutral',
    'success',
    'warning',
    'danger',
    'info',
  ]) {
    expect(css).toContain(`:host([tone='${tone}'])`);
    expect(css).toContain(`var(--war-color-${tone})`);
    const chip = await add({ label: 'x', tone });
    expect(chip.tone).toBe(tone);
  }
  expect(css).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
  expect(css).toContain('forced-colors');
  const chip = await add({ label: 'x', tone: 'unknown' });
  expect(chip.tone).toBeUndefined();
});

test('A03-F02 supports filled, outlined and soft appearances and ignores invalid ones', async () => {
  const css = chipCss();
  for (const appearance of ['filled', 'outlined', 'soft']) {
    const chip = await add({ label: 'x', tone: 'danger', appearance });
    expect(chip.appearance).toBe(appearance);
    expect(css).toContain(`[tone='danger'][appearance='${appearance}']`);
  }
  expect((await add({ appearance: 'glass' })).appearance).toBeUndefined();
  expect(css).toContain('--war-color-danger-container');
});

test('A03-F03 offers sm, md, lg sizes, rounded and pill shapes, and falls back safely', async () => {
  for (const size of ['sm', 'md', 'lg'])
    expect((await add({ size })).size).toBe(size);
  expect((await add({ size: 'huge' })).size).toBe('md');
  expect((await add()).shape).toBe('rounded');
  const pill = await add({ shape: 'pill' });
  expect(pill.shape).toBe('pill');
  expect(pill.getAttribute('shape')).toBe('pill');
  expect((await add({ shape: 'blob' })).shape).toBe('rounded');
  const css = chipCss();
  expect(css).toContain("[shape='pill']");
  expect(css).toContain('pointer: coarse');
  expect(css).toContain('min-block-size');
});

test('A03-F09 a read-only chip stays focusable but never acts', async () => {
  const chip = await add({ label: 'Pinned', variant: 'filter', readonly: '' });
  const control = part<HTMLButtonElement>(chip, 'control');
  expect(control?.tagName).toBe('BUTTON');
  expect(control?.disabled).toBe(false);
  const click = vi.fn();
  const change = vi.fn();
  chip.addEventListener('war-click', click);
  chip.addEventListener('war-change', change);
  control?.click();
  expect(click).not.toHaveBeenCalled();
  expect(change).not.toHaveBeenCalled();
  expect(chip.selected).toBe(false);
});

test('A03-F09 a read-only input chip has no remove button and ignores Backspace', async () => {
  const chip = await add({ label: 'Ada', variant: 'input', readonly: '' });
  const remove = vi.fn();
  chip.addEventListener('war-remove', remove);
  expect(part(chip, 'remove')).toBeNull();
  part(chip, 'base')?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Backspace', bubbles: true }),
  );
  expect(remove).not.toHaveBeenCalled();
});

test('A03-F09 states the reason of a disabled or read-only chip as tooltip and screen-reader text', async () => {
  const chip = await add({
    label: 'Admin',
    variant: 'filter',
    disabled: '',
    reason: 'Needs approval',
  });
  expect(part(chip, 'base')?.getAttribute('title')).toBe('Needs approval');
  expect(chip.shadowRoot?.querySelector('.sr-only')?.textContent).toContain(
    'Needs approval',
  );
  const plain = await add({ label: 'Free', reason: 'ignored' });
  expect(part(plain, 'base')?.hasAttribute('title')).toBe(false);
});

test('A03-F09 a disabled chip leaves the tab order and emits nothing', async () => {
  const chip = await add({ label: 'Off', variant: 'filter', disabled: '' });
  const control = part<HTMLButtonElement>(chip, 'control');
  expect(control?.disabled).toBe(true);
  const change = vi.fn();
  chip.addEventListener('war-change', change);
  chip.click();
  expect(change).not.toHaveBeenCalled();
});

function keydown(chip: WarChip, init: KeyboardEventInit): void {
  part(chip, 'base')?.dispatchEvent(
    new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init }),
  );
}

test('A02-F01 a removable chip shows a remove button, emits war-remove and animates away', async () => {
  vi.useFakeTimers();
  const chip = await add({ label: 'Ada', removable: '' });
  const removed = vi.fn();
  const remove = vi.fn();
  chip.addEventListener('war-remove', remove);
  chip.addEventListener('war-removed', removed);
  part<HTMLButtonElement>(chip, 'remove')?.click();
  expect(remove).toHaveBeenCalledOnce();
  expect(chip.hasAttribute('data-removing')).toBe(true);
  expect(chip.isConnected).toBe(true);
  vi.advanceTimersByTime(500);
  expect(removed).toHaveBeenCalledOnce();
  expect(chip.isConnected).toBe(false);
  vi.useRealTimers();
});

test('A02-F01 a cancelled war-remove keeps the chip; input chips never remove themselves', async () => {
  vi.useFakeTimers();
  const kept = await add({ label: 'Keep', removable: '' });
  kept.addEventListener('war-remove', (event) => event.preventDefault());
  part<HTMLButtonElement>(kept, 'remove')?.click();
  const input = await add({ label: 'Input', variant: 'input' });
  part<HTMLButtonElement>(input, 'remove')?.click();
  vi.advanceTimersByTime(500);
  expect(kept.isConnected).toBe(true);
  expect(kept.hasAttribute('data-removing')).toBe(false);
  expect(input.isConnected).toBe(true);
  vi.useRealTimers();
});

test('A02-F01 disabled and read-only removable chips cannot be removed, and a plain chip has no button', async () => {
  const disabled = await add({ label: 'D', removable: '', disabled: '' });
  expect(part<HTMLButtonElement>(disabled, 'remove')?.disabled).toBe(true);
  const readonly = await add({ label: 'R', removable: '', readonly: '' });
  expect(part(readonly, 'remove')).toBeNull();
  const plain = await add({ label: 'P' });
  expect(part(plain, 'remove')).toBeNull();
  const remove = vi.fn();
  disabled.addEventListener('war-remove', remove);
  keydown(disabled, { key: 'Delete' });
  expect(remove).not.toHaveBeenCalled();
});

test('A02-F02 removeKeys sets the keys, ignores IME composition and invalid values', async () => {
  const chip = await add({
    label: 'Ada',
    removable: '',
    'remove-keys': 'x',
  });
  const remove = vi.fn();
  chip.addEventListener('war-remove', (event) => {
    event.preventDefault();
    remove();
  });
  keydown(chip, { key: 'Backspace' });
  expect(remove).not.toHaveBeenCalled();
  keydown(chip, { key: 'x', isComposing: true });
  expect(remove).not.toHaveBeenCalled();
  keydown(chip, { key: 'x' });
  expect(remove).toHaveBeenCalledOnce();
  chip.removeKeys = 42 as unknown as string[];
  await chip.updateComplete;
  expect(chip.removeKeys).toEqual(['Backspace', 'Delete']);
});

test('A02-F02 removing the focused chip moves focus to the next chip, else the previous', async () => {
  vi.useFakeTimers();
  const box = document.createElement('div');
  document.body.append(box);
  const a = await add({ label: 'A', removable: '' }, '', box);
  const b = await add({ label: 'B', removable: '' }, '', box);
  const c = await add({ label: 'C', removable: '' }, '', box);
  part<HTMLButtonElement>(b, 'remove')?.focus();
  keydown(b, { key: 'Backspace' });
  expect(c.shadowRoot?.activeElement).toBe(part(c, 'remove'));
  vi.advanceTimersByTime(500);
  expect(b.isConnected).toBe(false);
  part<HTMLButtonElement>(c, 'remove')?.focus();
  keydown(c, { key: 'Delete' });
  expect(a.shadowRoot?.activeElement).toBe(part(a, 'remove'));
  vi.advanceTimersByTime(500);
  expect(c.isConnected).toBe(false);
  vi.useRealTimers();
});

test('A02-F03 undo keeps the chip for the window, restores it and expires', async () => {
  vi.useFakeTimers();
  const chip = await add({ label: 'Ada', removable: '', 'undo-window': '3000' });
  const undone = vi.fn();
  const removed = vi.fn();
  chip.addEventListener('war-undo', undone);
  chip.addEventListener('war-removed', removed);
  part<HTMLButtonElement>(chip, 'remove')?.click();
  await chip.updateComplete;
  expect(part(chip, 'base')?.getAttribute('role')).toBe('status');
  expect(part(chip, 'undo-text')?.textContent).toContain('Ada removed');
  // rapid second removal request is ignored while pending
  keydown(chip, { key: 'Delete' });
  part<HTMLButtonElement>(chip, 'undo')?.click();
  await chip.updateComplete;
  expect(undone).toHaveBeenCalledOnce();
  expect(part(chip, 'remove')).not.toBeNull();
  vi.advanceTimersByTime(5000);
  expect(chip.isConnected).toBe(true);
  part<HTMLButtonElement>(chip, 'remove')?.click();
  await chip.updateComplete;
  vi.advanceTimersByTime(3000 + 500);
  expect(removed).toHaveBeenCalledOnce();
  expect(chip.isConnected).toBe(false);
  vi.useRealTimers();
});

test('A02-F03 Ctrl+Z undoes a pending removal from the keyboard', async () => {
  vi.useFakeTimers();
  const chip = await add({ label: 'Ada', removable: '', 'undo-window': '3000' });
  keydown(chip, { key: 'Backspace' });
  await chip.updateComplete;
  keydown(chip, { key: 'z', ctrlKey: true });
  await chip.updateComplete;
  expect(part(chip, 'remove')).not.toBeNull();
  vi.advanceTimersByTime(5000);
  expect(chip.isConnected).toBe(true);
  vi.useRealTimers();
});

test('A02-F08 an error message marks the chip invalid and is exposed as tooltip and text', async () => {
  const chip = await add({
    label: 'nope',
    variant: 'input',
    error: 'Not an email',
  });
  expect(chip.isInvalid).toBe(true);
  expect(part(chip, 'base')?.getAttribute('title')).toBe('Not an email');
  expect(chip.shadowRoot?.querySelector('.sr-only')?.textContent).toContain(
    'Not an email',
  );
  chip.error = undefined;
  await chip.updateComplete;
  expect(chip.isInvalid).toBe(false);
});
