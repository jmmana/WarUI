/**
 * GRID-A20-F23: reusable contract for export adapters. Framework-agnostic:
 * it returns one result per check, so any test runner can assert on them.
 */
import type {
  ExportAdapter,
  ExportAdapterContext,
  ExportModelRow,
} from './export-adapters.js';

export interface ExportAdapterContractResult {
  readonly name: string;
  readonly ok: boolean;
  readonly error?: string;
}

function deepFreeze<T>(value: T): T {
  if (typeof value === 'object' && value !== null && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

const leaf = (
  level: number,
  values: unknown[],
  rowId?: number,
): ExportModelRow => ({
  kind: 'leaf',
  level,
  ...(rowId !== undefined && { rowId }),
  values,
  text: values.map((value) => (value instanceof Date ? 'Jan 1' : typeof value === 'number' ? String(value) : (value as string | null) ?? '')),
});

function sample(withHeader: boolean, grouped: boolean) {
  const rows: ExportModelRow[] = grouped
    ? [
        { kind: 'group', level: 0, values: ['North (2)', null], text: ['North (2)', ''] },
        leaf(1, ['Alpha', 10.5], 1),
        leaf(1, ['Beta', 4], 2),
        { kind: 'subtotal', level: 0, values: ['Total North', 14.5], text: ['Total North', '14.5'] },
        { kind: 'total', level: 0, values: ['Total', 14.5], text: ['Total', '14.5'] },
      ]
    : [
        leaf(0, ['=cmd|calc', 1], 1),
        leaf(0, ['a,"b"\n|c', 2.5], 2),
        leaf(0, ['', null], 3),
      ];
  const context: ExportAdapterContext = {
    format: 'contract',
    columns: [
      { id: 'name', label: 'Name', type: 'string', align: 'start' },
      { id: 'amount', label: 'Amount', type: 'number', align: 'end', width: 12, numberFormat: '#,##0.00' },
    ],
    header: withHeader
      ? { rows: [['Name', 'Amount']], merges: [], mode: 'flatten' }
      : undefined,
    direction: 'ltr',
    locale: 'en-US',
    title: 'Contract',
    fileName: 'contract',
    rowCount: rows.length,
    options: {},
    signal: undefined,
    warn: () => undefined,
  };
  return { rows, context };
}

async function drive(
  adapter: ExportAdapter,
  rows: readonly ExportModelRow[],
  context: ExportAdapterContext,
  batch: number,
): Promise<string | Uint8Array> {
  const state = await adapter.begin(context);
  for (let index = 0; index < rows.length; index += batch)
    await adapter.writeRows(state, rows.slice(index, index + batch), context);
  return adapter.end(state, context);
}

const same = (a: string | Uint8Array, b: string | Uint8Array): boolean =>
  typeof a === 'string' || typeof b === 'string'
    ? a === b
    : a.length === b.length && a.every((byte, index) => byte === b[index]);

/** Runs the adapter contract and reports every check. Never throws. */
export async function runExportAdapterContract(
  adapter: ExportAdapter,
): Promise<readonly ExportAdapterContractResult[]> {
  const results: ExportAdapterContractResult[] = [];
  const check = async (name: string, run: () => Promise<void> | void) => {
    try {
      await run();
      results.push({ name, ok: true });
    } catch (error) {
      results.push({
        name,
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  };
  const need = (condition: boolean, message: string) => {
    if (!condition) throw new Error(message);
  };
  const typed = (output: string | Uint8Array) =>
    need(
      adapter.binary ? output instanceof Uint8Array : typeof output === 'string',
      adapter.binary ? 'binary adapters must end with a Uint8Array' : 'text adapters must end with a string',
    );

  await check('declares id, label, extension, mimeType and binary', () => {
    need(/^[A-Za-z0-9][\w.-]*$/u.test(adapter.id), 'invalid id');
    need(!!adapter.label && !!adapter.mimeType, 'label and mimeType are required');
    need(!!adapter.extension && !adapter.extension.startsWith('.'), 'extension has no leading dot');
    need(typeof adapter.binary === 'boolean', 'binary must be a boolean');
  });
  await check('writes flat rows with a header', async () => {
    const { rows, context } = sample(true, false);
    typed(await drive(adapter, deepFreeze(rows), deepFreeze(context), 100));
  });
  await check('writes flat rows without a header', async () => {
    const { rows, context } = sample(false, false);
    typed(await drive(adapter, deepFreeze(rows), deepFreeze(context), 100));
  });
  await check('writes an empty row set', async () => {
    const { context } = sample(true, false);
    typed(await drive(adapter, [], deepFreeze({ ...context, rowCount: 0 }), 1));
  });
  await check('writes group, subtotal and total rows', async () => {
    const { rows, context } = sample(true, true);
    typed(await drive(adapter, deepFreeze(rows), deepFreeze(context), 100));
  });
  await check('does not depend on how rows are batched', async () => {
    const { rows, context } = sample(true, false);
    const whole = await drive(adapter, rows, context, 100);
    const split = await drive(adapter, rows, context, 1);
    need(same(whole, split), 'output changes with the writeRows batch size');
  });
  await check('is deterministic across runs', async () => {
    const { rows, context } = sample(true, true);
    const first = await drive(adapter, rows, context, 2);
    const second = await drive(adapter, rows, context, 2);
    need(same(first, second), 'two runs with the same model differ');
  });
  return results;
}
