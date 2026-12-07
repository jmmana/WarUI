import { afterEach, expect, test, vi } from 'vitest';
import { WarButton } from './war-button.js';
import { parseButtonShortcut } from './button-content.js';

async function make(
  attrs: Record<string, string> = {},
  text = 'Save',
): Promise<WarButton> {
  const button = new WarButton();
  button.textContent = text;
  for (const [name, value] of Object.entries(attrs))
    button.setAttribute(name, value);
  document.body.append(button);
  await button.updateComplete;
  return button;
}
const q = (button: WarButton, selector: string) =>
  button.shadowRoot!.querySelector<HTMLElement>(selector);
const base = (button: WarButton) => q(button, '[part=base]')!;

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
  vi.restoreAllMocks();
  WarButton.development = false;
});

test('A03-F01/F02 icons render in order and explicit props win', async () => {
  const button = await make({ icon: 'plus', 'icon-end': 'arrow-right' });
  const icons = button.shadowRoot!.querySelectorAll('[part=icon]');
  expect([...icons].map((i) => i.getAttribute('data-icon'))).toEqual([
    'plus',
    'arrow-right',
  ]);
  expect(icons[0]!.getAttribute('aria-hidden')).toBe('true');
  const end = await make({ icon: 'check', 'icon-position': 'end' });
  expect(q(end, '[part=end] [data-icon=check]')).not.toBeNull();
});

test('A03-F03 icon-only without a name warns exactly once', async () => {
  const warn = vi.fn<(warning: { code: string }) => void>();
  const button = new WarButton();
  WarButton.development = true;
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  button.onDevWarning = warn;
  button.iconOnly = true;
  document.body.append(button);
  await button.updateComplete;
  button.requestUpdate();
  await button.updateComplete;
  expect(
    warn.mock.calls.filter((c) => c[0].code === 'icon-only-missing-name'),
  ).toHaveLength(1);
});

test('A03-F04..F07 font and sprite icons, size, gap and alignment', async () => {
  const font = await make({ 'icon-class': 'fa fa-save' });
  expect(font.querySelector('i.fa-save[aria-hidden=true]')).not.toBeNull();
  const sprite = await make({
    'icon-sprite': '/i.svg#save',
    'icon-size': '20px',
    'icon-gap': '12px',
    'content-align': 'space-between',
  });
  expect(q(sprite, 'use')!.getAttribute('href')).toBe('/i.svg#save');
  expect(base(sprite).getAttribute('style')).toContain(
    '--war-button-icon-size:20px',
  );
  expect(base(sprite).getAttribute('style')).toContain('--war-button-gap:12px');
});

test('A03-F08 description below is linked with aria-describedby', async () => {
  const button = await make({
    description: 'Writes to disk',
    'description-placement': 'below',
  });
  const description = q(button, '[part=description]')!;
  expect(base(button).getAttribute('aria-describedby')).toBe(description.id);
});

test('A03-F09 shortcut renders kbd keys and aria-keyshortcuts', async () => {
  expect(parseButtonShortcut('Mod+S', true)).toEqual({
    keys: ['⌘', 'S'],
    aria: 'Meta+S',
  });
  const button = await make({ shortcut: 'Ctrl+S' });
  expect(button.shadowRoot!.querySelectorAll('kbd')).toHaveLength(2);
  expect(base(button).getAttribute('aria-keyshortcuts')).toBe('Control+S');
});

test('A03-F10..F12 badge, dot, max and compact', async () => {
  const button = await make({
    badge: '120',
    'badge-max': '99',
    'badge-label': '{count} unread',
    'aria-label': 'Inbox',
    dot: 'danger',
    'dot-label': 'Offline',
  });
  expect(q(button, '[part=badge]')!.textContent).toBe('99+');
  expect(base(button).getAttribute('aria-label')).toBe(
    'Inbox, 120 unread, Offline',
  );
  const zero = await make({ badge: '0', 'hide-when-zero': '' });
  expect(q(zero, '[part=badge]')).toBeNull();
  const compact = await make({
    badge: '1500',
    'badge-format': 'compact',
    locale: 'en',
  });
  expect(q(compact, '[part=badge]')!.textContent).toBe('1.5K');
});

test('A03-F13/F14 avatar falls back to initials; image names the button', async () => {
  const avatar = await make({ 'avatar-name': 'Ada King Lovelace' });
  expect(q(avatar, '[part=avatar]')!.textContent.trim()).toBe('AL');
  const image = await make(
    { 'image-src': 'logo.png', 'image-alt': 'Acme' },
    '',
  );
  expect(base(image).getAttribute('aria-label')).toBe('Acme');
});

test('A03-F15..F17 caret, expanded, label lines and mirroring', async () => {
  const button = await make({
    caret: '',
    'has-popup': 'menu',
    expanded: 'false',
    overflow: 'wrap',
    'label-lines': '2',
    icon: 'arrow-right',
    'icon-mirror': '',
  });
  expect(q(button, '[part=caret]')).not.toBeNull();
  expect(base(button).getAttribute('aria-expanded')).toBe('false');
  expect(base(button).hasAttribute('data-clamped')).toBe(true);
  expect(q(button, '[data-icon-mirror]')).not.toBeNull();
});

test('A03-F18 pressed swaps the icon', async () => {
  const button = await make({ icon: 'plus', 'icon-pressed': 'check' });
  button.pressed = true;
  await button.updateComplete;
  expect(q(button, '[data-icon=check]')).not.toBeNull();
});

test('A03-F19 badge changes are announced once per window', async () => {
  const button = await make({ badge: '1', 'announce-changes': '' });
  vi.useFakeTimers();
  button.badge = 2;
  await button.updateComplete;
  button.badge = 3;
  await button.updateComplete;
  vi.advanceTimersByTime(1000);
  const regions = document.querySelectorAll('[data-war-button-live]');
  expect(regions).toHaveLength(1);
  expect(regions[0]!.textContent).toBe('3');
});

test('A03-F20/F21 renderContent and named slots', async () => {
  const button = await make();
  button.renderContent = (context) => `custom ${context.label}`;
  await button.updateComplete;
  expect(base(button).textContent).toContain('custom Save');
  const slots = await make({ badge: '4' });
  expect(q(slots, 'slot[name=badge]')).not.toBeNull();
});
