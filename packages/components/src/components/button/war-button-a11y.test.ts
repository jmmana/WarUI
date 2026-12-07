import { afterEach, expect, test, vi } from 'vitest';
import { WarButton } from './war-button.js';

async function make(props: Partial<WarButton> = {}): Promise<WarButton> {
  const button = new WarButton();
  button.textContent = 'Options';
  Object.assign(button, props);
  document.body.append(button);
  await button.updateComplete;
  return button;
}
const base = (button: WarButton) =>
  button.shadowRoot!.querySelector<HTMLElement>('[part=base]')!;

afterEach(() => {
  document.body.replaceChildren();
  WarButton.development = false;
  vi.restoreAllMocks();
});

test('A08-F03 whitespace labels warn once unless silenced', async () => {
  WarButton.development = true;
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const warn = vi.fn();
  await make({ iconOnly: true, label: '  ', onDevWarning: warn });
  expect(warn).toHaveBeenCalledOnce();
  const quiet = vi.fn();
  await make({ iconOnly: true, a11yWarnings: false, onDevWarning: quiet });
  expect(quiet).not.toHaveBeenCalled();
});

test('A08-F08 toggle reports state and rejects label changes', async () => {
  WarButton.development = true;
  vi.spyOn(console, 'warn').mockImplementation(() => {});
  const warn = vi.fn();
  const changes = vi.fn();
  const button = await make({
    label: 'Mute',
    pressed: false,
    onDevWarning: warn,
    onPressedChange: changes,
  });
  button.click();
  await button.updateComplete;
  expect(base(button).getAttribute('aria-pressed')).toBe('true');
  expect(changes).toHaveBeenCalledExactlyOnceWith(true);
  button.label = 'Unmute';
  button.pressed = false;
  await button.updateComplete;
  expect(warn).toHaveBeenCalledWith(
    expect.objectContaining({ code: 'toggle-label-change' }),
  );
});

test('A08-F09 menu button wires the popup and its keys', async () => {
  const menu = document.createElement('div');
  menu.id = 'menu';
  menu.innerHTML =
    '<button role="menuitem">One</button><button role="menuitem">Two</button>';
  document.body.append(menu);
  const button = await make({
    hasPopup: 'menu',
    popupId: 'menu',
    expanded: false,
  });
  button.addEventListener('war-click', () => {
    button.expanded = !button.expanded;
  });
  expect(base(button).hasAttribute('aria-controls')).toBe(false);
  base(button).dispatchEvent(
    new KeyboardEvent('keydown', { key: 'ArrowUp', cancelable: true }),
  );
  await new Promise((done) => setTimeout(done, 10));
  expect(base(button).getAttribute('aria-expanded')).toBe('true');
  expect(base(button).getAttribute('aria-controls')).toBe('menu');
  expect(document.activeElement).toBe(menu.lastElementChild);
  menu.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
  await button.updateComplete;
  expect(base(button).getAttribute('aria-expanded')).toBe('false');
});

test('A08-F10 loading is busy, announced and inert', async () => {
  const activate = vi.fn();
  const button = await make({ loadingText: 'Saving', onActivate: activate });
  button.loading = true;
  await button.updateComplete;
  button.click();
  expect(base(button).getAttribute('aria-busy')).toBe('true');
  expect(activate).not.toHaveBeenCalled();
  expect(
    document.querySelector('[data-war-button-live=polite]')!.textContent,
  ).toBe('Saving');
});

test('A10-F06 system theme resolves, reports changes and sets the scheme', async () => {
  const changed = vi.fn();
  const button = await make({ theme: 'system', onThemeChange: changed });
  expect(button.getAttribute('data-resolved-scheme')).toBe('light');
  button.theme = 'dark';
  await button.updateComplete;
  expect(button.getAttribute('data-resolved-scheme')).toBe('dark');
  expect(changed).toHaveBeenCalledWith({ mode: 'dark', resolved: 'dark' });
});
