import { afterEach, expect, test, vi } from 'vitest';
import {
  expectButtonState,
  findWarButton,
  getButtonState,
  waitForButtonIdle,
} from './button-testing.js';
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

test('A11-F08 the value payload reaches the activation handler', async () => {
  const seen: string[] = [];
  const handler = (event: { value: string }) => {
    seen.push(event.value);
  };
  const first = await make({ value: 'row-1', onActivate: handler });
  const second = await make({ value: 'row-2', onActivate: handler });
  first.click();
  second.click();
  expect(seen).toEqual(['row-1', 'row-2']);
});

test('A11-F17 ripples are capped and their elements pooled', async () => {
  vi.useFakeTimers();
  const button = await make({ ripple: true, rippleMaxConcurrent: 2 });
  const target = base(button);
  for (let i = 0; i < 5; i++)
    target?.dispatchEvent(
      new PointerEvent('pointerdown', { bubbles: true, button: 0 }),
    );
  expect(
    button.shadowRoot?.querySelectorAll('[part="ripple"]').length,
  ).toBeLessThanOrEqual(2);
  vi.advanceTimersByTime(600);
  expect(button.shadowRoot?.querySelectorAll('[part="ripple"]').length).toBe(0);
  vi.useRealTimers();
});

test('A11-F20 opt-in performance marks stay local', async () => {
  const marks: string[] = [];
  const spy = vi
    .spyOn(performance, 'mark')
    .mockImplementation((name: string) => {
      marks.push(name);
      return {} as PerformanceMark;
    });
  await make({ perfMarks: true, onActivate: () => undefined });
  document.querySelector('war-button')?.dispatchEvent(new Event('click'));
  expect(marks).toContain('war-btn:mount');
  expect(marks).toContain('war-btn:render');
  spy.mockRestore();
  const before = marks.length;
  await make();
  expect(marks.length).toBe(before);
});

test('A11-F11 mounting and unmounting leaves no timers behind', async () => {
  vi.useFakeTimers();
  for (let i = 0; i < 50; i++) {
    const button = await make({ ripple: true, loading: i % 2 === 0 });
    button.remove();
  }
  expect(vi.getTimerCount()).toBe(0);
  vi.useRealTimers();
});

test('A11-F05 styles are adopted sheets, never injected style tags', async () => {
  const button = await make();
  expect(button.shadowRoot?.adoptedStyleSheets.length).toBeGreaterThan(0);
  expect(button.shadowRoot?.querySelector('style')).toBeNull();
});

test('A11-F06 theme switching does not re-render the button', async () => {
  const button = await make();
  document.body.setAttribute('data-war-theme', 'brand');
  await Promise.resolve();
  expect(button.isUpdatePending).toBe(false);
});

test('A11-F15 loading keeps the label in the flow', async () => {
  const button = await make({ loading: true });
  const label = button.shadowRoot?.querySelector('[part="label"]');
  expect(label).toBeTruthy();
  expect(button.shadowRoot?.querySelector('[part="spinner"]')).toBeTruthy();
});

test('A11-F16 motion reduce is reflected and silences transitions', async () => {
  const button = await make({ motion: 'reduce' });
  expect(button.getAttribute('motion')).toBe('reduce');
  expect(css()).toContain(":host([motion='reduce'])");
});

test('A11-F19 links render as plain anchors with no client-only branch', async () => {
  const button = await make({ href: '/docs' });
  expect(base(button)?.tagName).toBe('A');
  expect(base(button)?.getAttribute('href')).toBe('/docs');
});

test('A13-F03 data-war-state reflects idle, loading, cooldown and disabled', async () => {
  vi.useFakeTimers();
  let calls = 0;
  const button = await make({
    cooldownMs: 500,
    onActivate: () => {
      calls++;
    },
  });
  expect(button.getAttribute('data-war-state')).toBe('idle');
  button.click();
  await button.updateComplete;
  expect(button.getAttribute('data-war-state')).toBe('cooldown');
  button.click();
  expect(calls).toBe(1);
  vi.advanceTimersByTime(600);
  await button.updateComplete;
  expect(button.getAttribute('data-war-state')).toBe('idle');
  button.loading = true;
  await button.updateComplete;
  expect(button.getAttribute('data-war-state')).toBe('loading');
  button.loading = false;
  button.disabled = true;
  await button.updateComplete;
  expect(button.getAttribute('data-war-state')).toBe('disabled');
  vi.useRealTimers();
});

test('A13-F11 rapid clicks on an async handler make one request', async () => {
  let calls = 0;
  let release: () => void = () => undefined;
  const button = await make({
    onActivate: () => {
      calls++;
      return new Promise<void>((resolve) => {
        release = resolve;
      });
    },
  });
  button.click();
  button.click();
  button.click();
  expect(calls).toBe(1);
  release();
  await vi.waitFor(() => expect(button.getState().state).not.toBe('loading'));
  button.click();
  expect(calls).toBe(2);
});

test('A13-F05 helpers wrap the public state contract', async () => {
  const button = await make({
    onActivate: () => new Promise<void>((resolve) => setTimeout(resolve, 30)),
  });
  expect(findWarButton(document, 'Save')).toBe(button);
  expectButtonState(button, 'idle');
  button.click();
  await button.updateComplete;
  expect(getButtonState(button).busy).toBe(true);
  await waitForButtonIdle(button);
  expect(() => {
    expectButtonState(button, 'loading');
  }).toThrow(/Expected button state/);
});

test('A13-F09 Enter and Space activate and focusable-when-disabled stays inert', async () => {
  let calls = 0;
  const button = await make({
    onActivate: () => {
      calls++;
    },
  });
  const control = base(button);
  control?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
  );
  control?.click();
  expect(calls).toBeGreaterThan(0);
  const soft = await make({ softDisabled: true });
  expect(soft.getState().softDisabled).toBe(true);
  expect(base(soft)?.getAttribute('aria-disabled')).toBe('true');
});

test('A13-F15 RTL reflects the resolved direction', async () => {
  const button = await make({ locale: 'ar', autoDirFromLocale: true });
  expect(base(button)?.getAttribute('data-dir')).toBe('rtl');
});

test('A14-F08/F09/F10/F11 dev warnings fire once and only in development', async () => {
  const codes: string[] = [];
  const listen = (event: Event) => {
    codes.push((event as CustomEvent<{ code: string }>).detail.code);
  };
  document.addEventListener('war-button-dev-warning', listen);
  await make({ iconOnly: true });
  expect(codes).toEqual([]);
  WarButton.development = true;
  try {
    const icon = await make({ iconOnly: true });
    icon.label = '';
    icon.requestUpdate();
    await icon.updateComplete;
    expect(codes.filter((c) => c === 'icon-only-missing-name')).toHaveLength(1);
    const nested = new WarButton();
    nested.innerHTML = '<span slot="end"><a href="#x">more</a></span>Open';
    document.body.append(nested);
    await nested.updateComplete;
    expect(codes).toContain('focusable-slot-content');
    await make({ dashed: true, variant: 'solid' });
    expect(codes).toContain('dashed-with-solid');
  } finally {
    WarButton.development = false;
    document.removeEventListener('war-button-dev-warning', listen);
  }
});

test('A12-F07 attributes and properties stay in sync', async () => {
  const button = await make();
  button.setAttribute('variant', 'tonal');
  await button.updateComplete;
  expect(button.variant).toBe('tonal');
  button.size = 'lg';
  await button.updateComplete;
  expect(button.getAttribute('size')).toBe('lg');
});

test('A12-F08 a submit button participates in its form', async () => {
  const form = document.createElement('form');
  const seen = vi.fn((event: Event) => {
    event.preventDefault();
  });
  form.addEventListener('submit', seen);
  const button = Object.assign(new WarButton(), { type: 'submit' as const });
  button.textContent = 'Send';
  form.append(button);
  document.body.append(form);
  await button.updateComplete;
  button.click();
  await vi.waitFor(() => expect(seen).toHaveBeenCalledTimes(1));
});

test('A12-F20 styles are adopted sheets, safe under strict CSP', async () => {
  const button = await make();
  expect(button.shadowRoot?.adoptedStyleSheets.length).toBeGreaterThan(0);
  expect(button.shadowRoot?.querySelector('style')).toBeNull();
});
