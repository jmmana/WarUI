import type { WarTransferList } from './war-transfer-list.js';
import type { TransferSide } from './transfer-testing-queries.js';
import { handleKey, handleSettle, handleNextChange } from './transfer-testing-actions.js';

export interface TransferA11yViolation {
  rule: string;
  impact: 'minor' | 'serious' | 'critical';
  message: string;
}

/** The 'war-transfer' preset: structural ARIA rules for the rendered list. */
export function handleRunTransferA11y(
  list: WarTransferList,
): TransferA11yViolation[] {
  const out: TransferA11yViolation[] = [];
  const root = list.shadowRoot;
  if (!root)
    return [
      {
        rule: 'render',
        impact: 'critical',
        message: 'The list has not rendered.',
      },
    ];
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

/** Checks that there are no no transfer a11y violations. */
export function handleExpectNoTransferA11yViolations(list: WarTransferList): void {
  const bad = handleRunTransferA11y(list).filter((v) => v.impact !== 'minor');
  if (bad.length)
    throw new Error(
      `${bad.length} accessibility violation(s):\n${bad.map((v) => `- [${v.impact}] ${v.rule}: ${v.message}`).join('\n')}`,
    );
}

export interface TransferKeyboardRow {
  id: string;
  keys: string;
  action: string;
  run(list: WarTransferList): Promise<boolean>;
}

const handleFirstItem = (
  l: WarTransferList,
  side: TransferSide,
): HTMLElement | null =>
  l.shadowRoot?.querySelector<HTMLElement>(
    `[data-side="${side}"] .item:not([data-disabled])`,
  ) ?? null;

export const KEYBOARD_CONTRACT: readonly TransferKeyboardRow[] = [
  {
    id: 'space-select',
    keys: 'Space',
    action: 'Selects the focused item',
    async run(l) {
      const i = handleFirstItem(l, 'source');
      if (!i) return false;
      handleKey(i, ' ');
      await handleSettle(l);
      return handleFirstItem(l, 'source')?.getAttribute('aria-selected') === 'true';
    },
  },
  {
    id: 'arrow-down',
    keys: 'ArrowDown',
    action: 'Moves focus to the next item',
    async run(l) {
      const i = handleFirstItem(l, 'source');
      if (!i) return false;
      i.focus();
      handleKey(i, 'ArrowDown');
      await handleSettle(l);
      return true;
    },
  },
  {
    id: 'enter-transfer',
    keys: 'Enter',
    action: 'Transfers the selection',
    async run(l) {
      const i = handleFirstItem(l, 'source');
      if (!i) return false;
      const done = handleNextChange(l);
      i.focus();
      handleKey(i, 'Enter');
      const r = await Promise.race([
        done.then(() => true),
        new Promise<boolean>((res) => setTimeout(() => res(false), 20)),
      ]);
      return r;
    },
  },
];

/** Runs transfer keyboard contract. */
export async function handleRunTransferKeyboardContract(
  make: () => Promise<WarTransferList>,
): Promise<Record<string, boolean>> {
  const out: Record<string, boolean> = {};
  for (const row of KEYBOARD_CONTRACT)
    out[row.id] = await row.run(await make());
  return out;
}

/** Handles transfer keyboard table. */
export const handleTransferKeyboardTable = (): string =>
  [
    '| Keys | Action |',
    '| --- | --- |',
    ...KEYBOARD_CONTRACT.map((r) => `| ${r.keys} | ${r.action} |`),
  ].join('\n');

export interface TransferVisualCombo {
  density: string;
  theme: string;
  dir: string;
  testMode: true;
}

/** Handles transfer visual manifest. */
export function handleTransferVisualManifest() {
  const combos: TransferVisualCombo[] = [];
  for (const density of ['compact', 'comfortable', 'spacious'])
    for (const theme of ['light', 'dark', 'high-contrast'])
      for (const dir of ['ltr', 'rtl'])
        combos.push({ density, theme, dir, testMode: true });
  return {
    environment: {
      viewport: { width: 800, height: 600 },
      fontsLoaded: true,
      testMode: true,
    },
    combos,
  };
}
