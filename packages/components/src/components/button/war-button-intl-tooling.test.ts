import { afterEach, expect, test, vi } from 'vitest';
import type { CSSResult } from 'lit';
import { delegateWarButtons, warTokens, warVar } from './button-tooling.js';
import { WarButton } from './war-button.js';

async function make(
  props: Partial<WarButton> = {},
  attrs: Record<string, string> = {},
  parent: HTMLElement = document.body,
): Promise<WarButton> {
  const button = Object.assign(new WarButton(), props);
  button.textContent = 'Save';
  for (const [name, value] of Object.entries(attrs))
    button.setAttribute(name, value);
  parent.append(button);
  await button.updateComplete;
  return button;
}

const part = (button: WarButton, name: string) =>
  button.shadowRoot?.querySelector<HTMLElement>(`[part="${name}"]`);

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

test('A09-F05 dir overrides, auto detection and direction events', async () => {
  const button = await make();
  expect(part(button, 'base')?.hasAttribute('dir')).toBe(false);
  const changed = vi.fn();
  button.addEventListener('war-direction-change', changed);
  button.dir = 'rtl';
  await vi.waitFor(() =>
    expect(part(button, 'base')?.getAttribute('dir')).toBe('rtl'),
  );
  expect(part(button, 'base')?.dataset.dir).toBe('rtl');
  expect(changed).toHaveBeenCalledOnce();
  const auto = await make({ label: 'שמור' }, { dir: 'auto' });
  await vi.waitFor(() =>
    expect(part(auto, 'base')?.getAttribute('dir')).toBe('rtl'),
  );
});

test('A09-F09 locale resolution, lang, derived direction and events', async () => {
  const host = document.createElement('div');
  host.lang = 'en';
  document.body.append(host);
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  const invalid = await make({ locale: '!!' }, {}, host);
  expect(invalid.resolvedLocale).toBe('en');
  expect(part(invalid, 'base')?.hasAttribute('lang')).toBe(false);
  expect(warn).toHaveBeenCalled();
  const button = await make({ autoDirFromLocale: true }, {}, host);
  const changed = vi.fn();
  button.addEventListener('war-locale-change', changed);
  button.locale = 'ar-eg';
  await vi.waitFor(() => {
    expect(part(button, 'base')?.getAttribute('lang')).toBe('ar-EG');
    expect(part(button, 'base')?.getAttribute('dir')).toBe('rtl');
  });
  expect(changed).toHaveBeenCalledOnce();
});

test('A09-F10 badge digits follow locale and numberingSystem', async () => {
  const button = await make({ badge: 12, locale: 'en' });
  expect(part(button, 'badge')?.textContent).toBe('12');
  button.numberingSystem = 'arab';
  await button.updateComplete;
  expect(part(button, 'badge')?.textContent).toBe('١٢');
});

test('A09-F15 label and badge are isolated without control characters', async () => {
  const button = await make({ badge: 3 });
  const label = part(button, 'label')!;
  expect(label.getAttribute('dir')).toBe('auto');
  expect(label.hasAttribute('data-isolate')).toBe(true);
  // happy-dom does not resolve rules inside @layer, so assert on the sheet.
  const sheet = (WarButton.styles as unknown as CSSResult).cssText;
  expect(sheet).toMatch(
    /\[part='label'\]\[data-isolate\],\s*\[part='badge'\]\s*\{[^}]*unicode-bidi:\s*isolate/u,
  );
  expect(button.shadowRoot?.textContent).not.toMatch(/[‪-‮⁦-⁩]/);
  button.isolateLabel = false;
  await button.updateComplete;
  expect(label.hasAttribute('dir')).toBe(false);
});

test('A10-F19 token helpers and forwarded class and style', async () => {
  expect(warVar('button.fill')).toBe('var(--war-button-fill)');
  expect(warTokens.button.radius).toBe('var(--war-button-radius)');
  const button = await make({}, { class: 'x', style: '--war-button-gap: 9px' });
  expect(button.classList.contains('x')).toBe(true);
  expect(getComputedStyle(button).getPropertyValue('--war-button-gap')).toBe(
    '9px',
  );
});

test('A11-F10 one delegated listener serves every button', async () => {
  const add = vi.spyOn(document.body, 'addEventListener');
  const seen = vi.fn();
  const stop = delegateWarButtons(document.body, (_event, value, id) => {
    seen(value, id);
  });
  const first = await make(
    {},
    { 'data-value': '1', 'data-war-action': 'open' },
  );
  const off = await make({ disabled: true }, { 'data-value': '2' });
  expect(add.mock.calls.filter(([type]) => type === 'war-click')).toHaveLength(
    1,
  );
  part(first, 'label')?.click();
  part(off, 'base')?.click();
  expect(seen.mock.calls).toEqual([['1', 'open']]);
  stop();
});

test('A11-F18 deferAction runs the handler once, after a frame', async () => {
  const run = vi.fn();
  const button = await make({ deferAction: true, onActivate: run });
  let painted = false;
  requestAnimationFrame(() => (painted = true));
  part(button, 'base')?.click();
  expect(run).not.toHaveBeenCalled();
  await vi.waitFor(() => expect(run).toHaveBeenCalledOnce());
  expect(painted).toBe(true);
});

test('A13-F01 test ids on the focusable element and parts', async () => {
  const button = await make({ testId: 'save' });
  expect(part(button, 'base')?.dataset.testid).toBe('save');
  expect(part(button, 'label')?.dataset.testid).toBe('save-label');
  button.variant = 'outlined';
  await button.updateComplete;
  expect(part(button, 'base')?.dataset.testid).toBe('save');
  button.testId = undefined;
  await button.updateComplete;
  expect(part(button, 'base')?.hasAttribute('data-testid')).toBe(false);
  const provider = document.createElement('war-config-provider');
  provider.setAttribute('button', '{"testIdAttribute":"data-qa"}');
  document.body.append(provider);
  const scoped = await make({ testId: 'q' }, {}, provider);
  expect(part(scoped, 'base')?.getAttribute('data-qa')).toBe('q');
});

test('A13-F10 debounce edges, keyboard clicks, unmount and zero', async () => {
  vi.useFakeTimers();
  const run = vi.fn();
  const button = await make({
    debounceMs: 100,
    debounceMode: 'leading',
    onActivate: run,
  });
  const press = () => part(button, 'base')?.click();
  press();
  press();
  expect(run).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(100);
  button.debounceMode = 'trailing';
  press();
  press();
  expect(run).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(100);
  expect(run).toHaveBeenCalledTimes(2);
  press();
  button.remove();
  await vi.advanceTimersByTimeAsync(100);
  expect(run).toHaveBeenCalledTimes(2);
  document.body.append(button);
  button.debounceMs = 0;
  await button.updateComplete;
  press();
  press();
  expect(run).toHaveBeenCalledTimes(4);
  vi.useRealTimers();
});
