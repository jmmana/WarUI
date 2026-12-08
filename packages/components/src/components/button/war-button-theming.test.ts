import { afterEach, expect, test } from 'vitest';
import { WarButton } from './war-button.js';

async function make(props: Partial<WarButton> = {}): Promise<WarButton> {
  const button = Object.assign(new WarButton(), props);
  button.textContent = 'Save';
  document.body.append(button);
  await button.updateComplete;
  return button;
}

const css = () =>
  [WarButton.styles]
    .flat(Infinity as 1)
    .map((sheet) => (sheet as { cssText: string }).cssText)
    .join('\n');

const base = (button: WarButton) =>
  button.shadowRoot?.querySelector<HTMLElement>('[part="base"]');

afterEach(() => {
  document.body.replaceChildren();
});

test('A10-F01 colour tokens are read from custom properties', async () => {
  const button = await make();
  const text = css();
  expect(text).toContain('--war-button-background');
  expect(text).toContain('--war-button-foreground');
  expect(text).toContain('--war-button-border');
  expect(base(button)).toBeTruthy();
});

test('A10-F05 elevation drives the shadow token for elevated buttons', async () => {
  const button = await make({ variant: 'elevated', elevation: 3 });
  expect(base(button)?.getAttribute('data-elevation')).toBe('3');
  expect(css()).toContain('--war-button-shadow-3');
});

test('A10-F09 state is reflected in data attributes', async () => {
  const button = await make({ loading: true, size: 'lg' });
  expect(base(button)?.hasAttribute('data-loading')).toBe(true);
  expect(base(button)?.getAttribute('data-state')).toBe('loading');
  expect(base(button)?.getAttribute('data-size')).toBeTruthy();
  button.loading = false;
  button.disabled = true;
  await button.updateComplete;
  expect(base(button)?.getAttribute('data-state')).toBe('disabled');
});

test('A10-F11 classes merge onto parts and update', async () => {
  const button = await make({ classes: { root: 'a b', label: 'c' } });
  expect(base(button)?.classList.contains('a')).toBe(true);
  expect(
    button.shadowRoot?.querySelector('[part="label"]')?.classList.contains('c'),
  ).toBe(true);
  button.classes = { root: 'z' };
  await button.updateComplete;
  expect(base(button)?.classList.contains('a')).toBe(false);
  expect(base(button)?.classList.contains('z')).toBe(true);
});

test('A10-F15 motion tokens feed the transition', () => {
  const text = css();
  expect(text).toContain('--war-button-transition-duration');
  expect(text).toContain('--war-button-transition-easing');
  expect(text).toContain('--war-button-press-scale');
});

test('A10-F16 unstyled reflects and keeps behaviour and ARIA', async () => {
  const button = await make({ unstyled: true, keepFocusRing: true });
  expect(button.hasAttribute('unstyled')).toBe(true);
  expect(button.hasAttribute('keep-focus-ring')).toBe(true);
  expect(css()).toContain(':host([unstyled])');
  expect(base(button)?.getAttribute('data-state')).toBe('idle');
});
