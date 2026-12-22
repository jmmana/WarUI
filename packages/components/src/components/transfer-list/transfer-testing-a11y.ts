import type { WarTransferList } from './war-transfer-list.js';

export interface TransferA11yViolation {
  rule: string;
  impact: 'minor' | 'serious' | 'critical';
  message: string;
}

/** Collects accessible-name violations for lists, options, buttons and inputs. */
function getCollectTransferNameViolations(
  root: ShadowRoot,
): TransferA11yViolation[] {
  const out: TransferA11yViolation[] = [];
  for (const lb of root.querySelectorAll('[role="listbox"],[role="grid"]'))
    if (!lb.getAttribute('aria-label') && !lb.getAttribute('aria-labelledby'))
      out.push({
        rule: 'listbox-name',
        impact: 'critical',
        message: 'A list has no accessible name.',
      });
  for (const o of root.querySelectorAll('[role="option"]'))
    if (!o.hasAttribute('aria-selected'))
      out.push({
        rule: 'option-selected',
        impact: 'serious',
        message: 'An option lacks aria-selected.',
      });
  for (const b of root.querySelectorAll('button'))
    if (!b.getAttribute('aria-label') && !b.textContent?.trim())
      out.push({
        rule: 'button-name',
        impact: 'critical',
        message: 'A button has no name.',
      });
  for (const i of root.querySelectorAll('input'))
    if (!i.getAttribute('aria-label') && !i.id)
      out.push({
        rule: 'input-label',
        impact: 'serious',
        message: 'An input has no label.',
      });
  return out;
}

/** Collects live-region and duplicate-id violations. */
function getCollectTransferStructureViolations(
  root: ShadowRoot,
): TransferA11yViolation[] {
  const out: TransferA11yViolation[] = [];
  if (!root.querySelector('[aria-live]'))
    out.push({
      rule: 'live-region',
      impact: 'serious',
      message: 'There is no live region.',
    });
  const ids = [...root.querySelectorAll('[id]')].map((n) => n.id);
  for (const d of ids.filter((x, i) => ids.indexOf(x) !== i))
    out.push({
      rule: 'duplicate-id',
      impact: 'serious',
      message: `Duplicate id "${d}".`,
    });
  return out;
}

/** The 'war-transfer' preset: structural ARIA rules for the rendered list. */
export function handleTransferA11y(
  list: WarTransferList,
): TransferA11yViolation[] {
  const root = list.shadowRoot;
  if (!root)
    return [
      {
        rule: 'render',
        impact: 'critical',
        message: 'The list has not rendered.',
      },
    ];
  return [
    ...getCollectTransferNameViolations(root),
    ...getCollectTransferStructureViolations(root),
  ];
}

/** Handles no transfer a11y violations. */
export function handleNoTransferA11yViolations(list: WarTransferList): void {
  const bad = handleTransferA11y(list).filter((v) => v.impact !== 'minor');
  if (bad.length)
    throw new Error(
      `${bad.length} accessibility violation(s):\n${bad.map((v) => `- [${v.impact}] ${v.rule}: ${v.message}`).join('\n')}`,
    );
}
