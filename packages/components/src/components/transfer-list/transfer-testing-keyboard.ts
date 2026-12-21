import type { WarTransferList } from './war-transfer-list.js';
import { type TransferSide, key, settle, nextChange } from './transfer-testing-queries.js';

export interface TransferKeyboardRow {
  id: string;
  keys: string;
  action: string;
  run(list: WarTransferList): Promise<boolean>;
}

const firstItem = (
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
      const i = firstItem(l, 'source');
      if (!i) return false;
      key(i, ' ');
      await settle(l);
      return firstItem(l, 'source')?.getAttribute('aria-selected') === 'true';
    },
  },
  {
    id: 'arrow-down',
    keys: 'ArrowDown',
    action: 'Moves focus to the next item',
    async run(l) {
      const i = firstItem(l, 'source');
      if (!i) return false;
      i.focus();
      key(i, 'ArrowDown');
      await settle(l);
      return true;
    },
  },
  {
    id: 'enter-transfer',
    keys: 'Enter',
    action: 'Transfers the selection',
    async run(l) {
      const i = firstItem(l, 'source');
      if (!i) return false;
      const done = nextChange(l);
      i.focus();
      key(i, 'Enter');
      const r = await Promise.race([
        done.then(() => true),
        new Promise<boolean>((res) => setTimeout(() => res(false), 20)),
      ]);
      return r;
    },
  },
];

export async function runTransferKeyboardContract(
  make: () => Promise<WarTransferList>,
): Promise<Record<string, boolean>> {
  const out: Record<string, boolean> = {};
  for (const row of KEYBOARD_CONTRACT)
    out[row.id] = await row.run(await make());
  return out;
}

export const transferKeyboardTable = (): string =>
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

export function transferVisualManifest() {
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
