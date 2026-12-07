import type { WarIconButton } from './war-icon-button.js';

/** What a test can assert about a button. */
export interface IconButtonState {
  label: string;
  icon: string;
  active: boolean;
  pressed: boolean | undefined;
  disabled: boolean;
  busy: boolean;
  loading: boolean;
}

function base(el: WarIconButton): HTMLElement | null {
  return el.shadowRoot?.querySelector<HTMLElement>('[part=base]') ?? null;
}

/** Clicks like a user: ignored while disabled or busy, queued before the first render. */
export function clickIconButton(el: WarIconButton): void {
  el.click();
}

/** Clicks a toggle button and returns its new active state. */
export function toggleIconButton(el: WarIconButton): boolean {
  el.click();
  return el.active;
}

/** Reads the state a test usually asserts. */
export function getIconButtonState(el: WarIconButton): IconButtonState {
  const native = base(el);
  return {
    label: String(el.label ?? ''),
    icon: String(el.icon ?? ''),
    active: el.active,
    pressed: el.toggle ? el.active : undefined,
    disabled: native?.getAttribute('aria-disabled') === 'true',
    busy: native?.getAttribute('aria-busy') === 'true',
    loading: el.loading,
  };
}

/** Throws a readable error when the button does not match; handy in any test runner. */
export function expectIconButton(
  el: WarIconButton,
  expected: Partial<IconButtonState>,
): void {
  const state = getIconButtonState(el);
  for (const [key, value] of Object.entries(expected) as [
    keyof IconButtonState,
    unknown,
  ][])
    if (state[key] !== value)
      throw new Error(
        `war-icon-button ${key}: expected ${String(value)} but got ${String(state[key])}`,
      );
}

/** One-line debug text, for logs and failing-test messages. */
export function describeIconButton(el: WarIconButton): string {
  const s = getIconButtonState(el);
  return `[war-icon-button "${s.label}" icon=${s.icon} active=${s.active} disabled=${s.disabled} busy=${s.busy}]`;
}
