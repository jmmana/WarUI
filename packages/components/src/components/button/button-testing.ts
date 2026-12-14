import { parseButtonColor, wcagContrast } from './button-colors.js';
import type { WarButton } from './war-button.js';

export interface WarButtonA11yIssue {
  code:
    'missing-name' | 'label-not-in-name' | 'small-target' | 'redundant-role';
  message: string;
}

export interface WarButtonContrastResult {
  state: 'rest' | 'hover' | 'active' | 'focus';
  ratio: number | undefined;
  passes: boolean | undefined;
}

const clean = (text: string | null | undefined): string =>
  (text ?? '').replace(/\s+/g, ' ').trim();

/**
 * Checks one rendered `war-button`: name, label in name, 24px target and role.
 * Runs locally and sends nothing. Sizes of zero (no layout engine) are skipped.
 */
export async function auditWarButtonA11y(
  button: WarButton,
): Promise<WarButtonA11yIssue[]> {
  await button.updateComplete;
  const control = button.shadowRoot?.querySelector<HTMLElement>('[part=base]');
  const issues: WarButtonA11yIssue[] = [];
  const add = (code: WarButtonA11yIssue['code'], message: string) =>
    issues.push({ code, message });
  const visible = button.iconOnly ? '' : clean(button.textContent);
  const spoken = clean(
    control?.getAttribute('aria-label') ||
      button.getAttribute('aria-label') ||
      button.label,
  );
  if (!spoken && !visible && !button.getAttribute('aria-labelledby'))
    add('missing-name', 'The button has no accessible name.');
  if (
    spoken &&
    visible &&
    !spoken.toLowerCase().includes(visible.toLowerCase())
  )
    add('label-not-in-name', `"${spoken}" does not contain "${visible}".`);
  const box = control?.getBoundingClientRect();
  if (box && box.width && box.height && (box.width < 24 || box.height < 24))
    add('small-target', 'The target is smaller than 24 by 24 CSS pixels.');
  if (
    control?.tagName === 'BUTTON' &&
    control.getAttribute('role') === 'button'
  )
    add('redundant-role', 'A native button needs no role.');
  return issues;
}

/**
 * Measures label contrast in each interaction state of the active theme.
 * `ratio` is undefined when the colours cannot be resolved (no layout engine,
 * gradients or transparent backgrounds).
 */
export async function auditWarButtonContrast(
  button: WarButton,
): Promise<WarButtonContrastResult[]> {
  const previous = button.forcedState;
  const results: WarButtonContrastResult[] = [];
  for (const state of ['rest', 'hover', 'active', 'focus'] as const) {
    button.forcedState = state;
    await button.updateComplete;
    const control = button.shadowRoot?.querySelector('[part=base]');
    const style = control ? getComputedStyle(control) : undefined;
    const text = parseButtonColor(style?.color);
    const surface = parseButtonColor(style?.backgroundColor);
    const ratio =
      text && surface && surface.a === 1
        ? wcagContrast(
            [text.r, text.g, text.b],
            [surface.r, surface.g, surface.b],
          )
        : undefined;
    results.push({
      state,
      ratio,
      passes: ratio === undefined ? undefined : ratio >= 4.5,
    });
  }
  button.forcedState = previous;
  return results;
}

/** Reads the public state contract of a button without touching internals. */
export function getButtonState(button: WarButton): {
  state: string;
  busy: boolean;
  pressed: boolean | undefined;
  disabled: boolean;
} {
  const snapshot = button.getState();
  return {
    state: button.getAttribute('data-war-state') ?? snapshot.state,
    busy: snapshot.loading,
    pressed: button.pressed,
    disabled: snapshot.disabled,
  };
}

/** Throws when the button is not in the expected state. */
export function expectButtonState(button: WarButton, expected: string): void {
  const actual = getButtonState(button).state;
  if (actual !== expected)
    throw new Error(
      `Expected button state "${expected}" but found "${actual}".`,
    );
}

/** Resolves once loading and cooldown have ended. */
export async function waitForButtonIdle(
  button: WarButton,
  timeoutMs = 2000,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    await button.updateComplete;
    const { state } = getButtonState(button);
    if (state !== 'loading' && state !== 'cooldown') return;
    if (Date.now() > deadline)
      throw new Error(`Button still "${state}" after ${timeoutMs}ms.`);
    await new Promise((resolve) => setTimeout(resolve, 10));
  }
}

/** The first `war-button` whose accessible name matches. */
export function findWarButton(
  root: ParentNode,
  name: string | RegExp,
): WarButton | undefined {
  return [...root.querySelectorAll<WarButton>('war-button')].find((button) => {
    const control = button.shadowRoot?.querySelector('[part=base]');
    const label = (
      control?.getAttribute('aria-label') ??
      button.getAttribute('aria-label') ??
      button.textContent
    )
      ?.replace(/\s+/gu, ' ')
      .trim();
    return (
      label !== undefined &&
      (typeof name === 'string' ? label === name : name.test(label))
    );
  });
}

export interface WarButtonToggleCheck {
  /** `aria-pressed` before, after each activation. */
  steps: (string | null)[];
  /** True when every activation flipped the state. */
  passes: boolean;
}

/**
 * Activates a toggle button twice and checks that `aria-pressed` flips each
 * time and ends where it started.
 */
export async function verifyWarButtonToggle(
  button: WarButton,
): Promise<WarButtonToggleCheck> {
  const read = async (): Promise<string | null> => {
    await button.updateComplete;
    const control = button.shadowRoot?.querySelector('[part=base]');
    return control?.getAttribute('aria-pressed') ?? null;
  };
  const control = button.shadowRoot?.querySelector<HTMLElement>('[part=base]');
  const steps = [await read()];
  for (let round = 0; round < 2; round += 1) {
    control?.click();
    steps.push(await read());
  }
  const [first, second, third] = steps;
  return {
    steps,
    passes: first !== null && second !== first && third === first,
  };
}

export interface WarButtonLoadingFlow {
  /** `aria-busy` right after the click. */
  busy: boolean;
  /** True when a second click during loading did not start another run. */
  reactivationBlocked: boolean;
  /** True when the button ended idle with focus on its control. */
  idle: boolean;
  focusKept: boolean;
}

/**
 * Clicks a button with an async handler and checks the whole flow: it becomes
 * busy, a second click is ignored while busy, and it returns to idle with
 * focus where it was.
 */
export async function clickWarButtonAndAwaitIdle(
  button: WarButton,
  timeoutMs = 2000,
): Promise<WarButtonLoadingFlow> {
  await button.updateComplete;
  const control = button.shadowRoot?.querySelector<HTMLElement>('[part=base]');
  let clicks = 0;
  const count = (): void => {
    clicks += 1;
  };
  button.addEventListener('war-activate', count);
  control?.focus();
  control?.click();
  await button.updateComplete;
  const busy = control?.getAttribute('aria-busy') === 'true';
  const before = clicks;
  control?.click();
  await button.updateComplete;
  const reactivationBlocked = busy && clicks === before;
  await waitForButtonIdle(button, timeoutMs);
  button.removeEventListener('war-activate', count);
  const focusKept = button.shadowRoot?.activeElement === control;
  return {
    busy,
    reactivationBlocked,
    idle: !getButtonState(button).busy,
    focusKept,
  };
}
