import { afterEach, expect, test, vi } from 'vitest';
import {
  WarButton,
  type WarButtonSize,
  type WarButtonVariant,
} from './war-button.js';

function addButton(): WarButton {
  const button = new WarButton();
  button.textContent = 'Run';
  document.body.append(button);
  return button;
}

function base(button: WarButton): HTMLButtonElement | HTMLAnchorElement {
  const native = button.shadowRoot?.querySelector('button, a');
  if (
    !(native instanceof HTMLButtonElement) &&
    !(native instanceof HTMLAnchorElement)
  ) {
    throw new Error('WarButton did not render its native control');
  }
  return native;
}

afterEach(() => {
  document.body.replaceChildren();
  WarButton.development = false;
  vi.restoreAllMocks();
});

test.each<WarButtonVariant>([
  'primary',
  'secondary',
  'tertiary',
  'danger',
  'ghost',
  'link',
])('reflects the %s variant', async (variant) => {
  const button = addButton();
  button.variant = variant;
  await button.updateComplete;
  expect(button.getAttribute('variant')).toBe(variant);
  expect(base(button).localName).toBe('button');
});

test.each<WarButtonSize>(['sm', 'md', 'lg'])(
  'reflects the %s size and full width',
  async (size) => {
    const button = addButton();
    button.size = size;
    button.fullWidth = true;
    await button.updateComplete;
    expect(button.getAttribute('size')).toBe(size);
    expect(button.hasAttribute('full-width')).toBe(true);
    expect(button.shadowRoot?.querySelector('slot[name=start]')).not.toBeNull();
    expect(button.shadowRoot?.querySelector('slot[name=end]')).not.toBeNull();
  },
);

test('invalid size falls back to md and invalid tone or appearance are dropped', async () => {
  const button = addButton();
  button.setAttribute('size', 'xxl');
  button.setAttribute('tone', 'PRIMARY');
  button.setAttribute('appearance', 'glass');
  await button.updateComplete;
  expect(button.size).toBe('md');
  expect(button.getAttribute('size')).toBe('md');
  expect(button.tone).toBeUndefined();
  expect(button.hasAttribute('tone')).toBe(false);
  expect(button.appearance).toBeUndefined();
  expect(button.hasAttribute('appearance')).toBe(false);
});

test('valid tone and appearance are reflected for the tone styles', async () => {
  const button = addButton();
  button.tone = 'success';
  button.appearance = 'soft';
  await button.updateComplete;
  expect(button.getAttribute('tone')).toBe('success');
  expect(button.getAttribute('appearance')).toBe('soft');
});

test('icon-only presentation uses its explicit name and warns when it is missing in development', async () => {
  WarButton.development = true;
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const button = addButton();
  button.iconOnly = true;
  await button.updateComplete;
  expect(warn).toHaveBeenCalledOnce();
  button.label = 'Settings';
  await button.updateComplete;
  expect(base(button).getAttribute('aria-label')).toBe('Settings');
});

test('disabled, soft-disabled and loading all block activation', async () => {
  const button = addButton();
  const click = vi.fn();
  button.addEventListener('war-click', click);
  button.disabled = true;
  await button.updateComplete;
  expect(base(button).hasAttribute('disabled')).toBe(true);
  button.click();

  button.disabled = false;
  button.softDisabled = true;
  await button.updateComplete;
  expect(base(button).hasAttribute('disabled')).toBe(false);
  expect(base(button).getAttribute('aria-disabled')).toBe('true');
  button.click();

  button.softDisabled = false;
  button.loading = true;
  await button.updateComplete;
  expect(base(button).getAttribute('aria-busy')).toBe('true');
  expect(button.shadowRoot?.querySelector('[part=spinner]')).not.toBeNull();
  expect(button.shadowRoot?.querySelector('[part=label] slot')).not.toBeNull();
  button.click();
  expect(click).not.toHaveBeenCalled();

  button.loading = false;
  await button.updateComplete;
  button.click();
  expect(click).toHaveBeenCalledOnce();
});

test('renders native link metadata and removes the destination when hard disabled', async () => {
  const button = addButton();
  button.href = '/download';
  button.target = '_blank';
  button.download = 'report.pdf';
  await button.updateComplete;
  expect(base(button).localName).toBe('a');
  expect(base(button).getAttribute('href')).toBe('/download');
  expect(base(button).getAttribute('download')).toBe('report.pdf');
  expect(base(button).getAttribute('rel')).toBe('noopener');

  button.disabled = true;
  await button.updateComplete;
  expect(base(button).getAttribute('href')).toBeNull();
  expect(base(button).tabIndex).toBe(-1);
});

test('uses a temporary submitter and supports reset and cancellation on an external form', async () => {
  const form = document.createElement('form');
  form.id = 'external-form';
  const requestSubmit = vi
    .spyOn(form, 'requestSubmit')
    .mockImplementation((submitter) => {
      expect(submitter?.getAttribute('name')).toBe('action');
      expect(submitter?.getAttribute('value')).toBe('save');
      expect(form.contains(submitter ?? null)).toBe(true);
    });
  const reset = vi.spyOn(form, 'reset');
  document.body.append(form);
  const button = addButton();
  button.setAttribute('form', form.id);
  button.type = 'submit';
  button.name = 'action';
  button.value = 'save';
  await button.updateComplete;
  button.addEventListener('war-click', (event) => event.preventDefault(), {
    once: true,
  });
  button.click();
  expect(requestSubmit).not.toHaveBeenCalled();
  button.click();
  expect(requestSubmit).toHaveBeenCalledOnce();
  expect(form.querySelector('button')).toBeNull();

  button.type = 'reset';
  await button.updateComplete;
  button.click();
  expect(reset).toHaveBeenCalledOnce();
});

test('exposes radius and label custom properties for WarButtonGroup', () => {
  const css = String(
    (WarButton.styles as unknown as { cssText?: string }[])
      .map((style) => style.cssText ?? '')
      .join(''),
  );
  expect(css).toContain('var(--war-button-radius, var(--war-radius-md))');
  expect(css).toContain('--war-button-label-overflow');
  expect(css).toContain('--war-button-label-text-overflow');
});
