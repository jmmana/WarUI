import type { WarComboBox } from './war-combo-box.js';

export interface Violation {
  rule: string;
  impact: 'critical' | 'serious' | 'moderate';
  message: string;
}

/**
 * Accessibility rules for one rendered combo box, named after the matching axe rules.
 * The same rule set runs in the docs panel and in the unit tests; the browser matrix in
 * CI additionally runs axe itself through the Playwright integration.
 */
export function getComboAudit(box: WarComboBox): Violation[] {
  const root = box.shadowRoot;
  const out: Violation[] = [];
  const fail = (rule: string, impact: Violation['impact'], message: string) =>
    out.push({ rule, impact, message });
  const input = root?.querySelector<HTMLInputElement>('[role=combobox]');
  if (!input) {
    fail('aria-required-children', 'critical', 'No element has role combobox');
    return out;
  }
  resolveInputViolations(root, input, fail);
  if (input.getAttribute('aria-expanded') === 'true')
    resolvePopupViolations(root, fail);
  if (
    input.getAttribute('aria-invalid') === 'true' &&
    !root?.querySelector('[role=alert]')
  )
    fail(
      'aria-valid-attr-value',
      'serious',
      'Invalid field without an announced error',
    );
  if (box.disabled && !input.disabled)
    fail(
      'aria-allowed-attr',
      'moderate',
      'Disabled combo box leaves the input enabled',
    );
  return out;
}

type FailFn = (
  rule: string,
  impact: Violation['impact'],
  message: string,
) => void;

/** Checks the name and aria attributes of the combobox input. */
function resolveInputViolations(
  root: ShadowRoot | null,
  input: HTMLInputElement,
  fail: FailFn,
): void {
  const name =
    input.getAttribute('aria-label') ||
    input.getAttribute('aria-labelledby') ||
    root?.querySelector('label')?.textContent?.trim();
  if (!name)
    fail(
      'aria-input-field-name',
      'serious',
      'The combobox has no accessible name',
    );
  const expanded = input.getAttribute('aria-expanded');
  if (expanded !== 'true' && expanded !== 'false')
    fail(
      'aria-valid-attr-value',
      'critical',
      'aria-expanded must be true or false',
    );
  const controls = input.getAttribute('aria-controls');
  const list = controls ? root?.getElementById(controls) : null;
  if (!list)
    fail(
      'aria-valid-attr-value',
      'critical',
      'aria-controls does not point at the popup',
    );
  const active = input.getAttribute('aria-activedescendant');
  if (active && !root?.getElementById(active))
    fail(
      'aria-valid-attr-value',
      'critical',
      'aria-activedescendant points at a missing element',
    );
}

/** Checks that an open popup lists options with ids or an empty message. */
function resolvePopupViolations(root: ShadowRoot | null, fail: FailFn): void {
  const rows =
    root?.querySelectorAll('[role=option], [role=treeitem], [role=row]') ?? [];
  if (!rows.length && !root?.querySelector('[part~=empty]'))
    fail(
      'aria-required-children',
      'serious',
      'The open popup has no options and no empty message',
    );
  for (const row of rows)
    if (!row.id) fail('duplicate-id', 'moderate', 'An option has no id');
}

/** States the CI matrix covers. */
export const AUDIT_STATES = [
  'closed',
  'open',
  'open with a highlighted option',
  'multiple with chips',
  'invalid',
  'disabled',
  'empty results',
] as const;

/** Keeps the public name `auditCombo` for existing imports. */
export { getComboAudit as auditCombo };
