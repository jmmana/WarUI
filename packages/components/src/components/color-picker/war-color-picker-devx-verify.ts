import { type KeyRow, KEYBOARD_MAP } from './devx-data.js';
import { emitWarning } from './war-color-picker-devx.js';
import { type Host, priv, rec } from './war-color-picker-devx-internals.js';

/* ---- accessibility audit (built-in rule set) ---- */
export interface AuditViolation {
  rule: string;
  node: Element;
  message: string;
}

export function auditAccessibility(el: Element): AuditViolation[] {
  const out: AuditViolation[] = [];
  const root = el.shadowRoot;
  if (!root) return out;
  const name = (n: Element) =>
    n.getAttribute('aria-label') ||
    n.getAttribute('aria-labelledby') ||
    n.textContent?.trim() ||
    (n as HTMLInputElement).labels?.length;
  for (const n of root.querySelectorAll('[role="slider"]')) {
    if (!name(n))
      out.push({
        rule: 'aria-input-field-name',
        node: n,
        message: 'Slider has no accessible name.',
      });
    for (const a of ['aria-valuenow', 'aria-valuemin', 'aria-valuemax'])
      if (!n.hasAttribute(a))
        out.push({
          rule: 'aria-required-attr',
          node: n,
          message: `Missing ${a}.`,
        });
  }
  for (const n of root.querySelectorAll('button, input'))
    if (!name(n) && (n as HTMLInputElement).type !== 'hidden')
      out.push({
        rule: n.tagName === 'BUTTON' ? 'button-name' : 'label',
        node: n,
        message: 'Control has no accessible name.',
      });
  const dialog = root.querySelector('[role="dialog"]');
  if (dialog && !name(dialog))
    out.push({
      rule: 'aria-dialog-name',
      node: dialog,
      message: 'Dialog has no accessible name.',
    });
  if (out.length)
    emitWarning(el as Host, 'No accessible name was found for a picker part.', {
      count: out.length,
    });
  return out;
}


/* ---- behaviour verification ---- */
export interface Verification {
  id: string;
  ok: boolean;
  expected?: unknown;
  actual?: unknown;
  step?: string;
}

function fire(el: Host, panel: string, key: string): void {
  const slider = el.shadowRoot?.querySelector(
    `[data-panel="${panel}"] [role="slider"]`,
  );
  slider?.dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
}

export function verifyKeyRow(el: Host, row: KeyRow): Verification {
  const p = priv(el);
  p.setColor({ h: 100, s: 50, v: 50, a: 0.5 });
  const before = { ...p.color };
  fire(el, row.target, row.key);
  const step =
    Number(rec(el).keyboardStep) > 0 ? Number(rec(el).keyboardStep) : 1;
  const large = Number(rec(el).largeStep) > 0 ? Number(rec(el).largeStep) : 10;
  const d = row.delta(step, large);
  const max = row.channel === 'h' ? 360 : row.channel === 'a' ? 1 : 100;
  const expected =
    typeof d === 'number'
      ? Math.min(max, Math.max(0, before[row.channel] + d))
      : d.to;
  const actual = p.color[row.channel];
  return {
    id: row.id,
    ok: Math.abs(actual - expected) < 1e-6,
    expected,
    actual,
    step: `${row.key} on ${row.target}`,
  };
}

export function verifyAll(el: Host): Verification[] {
  return KEYBOARD_MAP.map((row) => verifyKeyRow(el, row));
}
