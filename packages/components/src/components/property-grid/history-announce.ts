/** What undo, redo and `goTo` say, and what they check again. */
import { devWarn } from '../../base/dev-warn.js';
import { getRegion } from './binding.js';
import { getState, type Edit } from './grid-state.js';
import { createEntry } from './history-entries.js';
import { formatStep, getLabel } from './history-labels.js';
import { getHistoryOptions } from './history-options.js';
import { formatScalar } from './property-infer.js';
import { createRows, type PropertyRow } from './property-rows.js';
import { applyValidity, setMuted } from './validity.js';
import type { GridContext } from './features/grid.js';
import type { WarPropertyAnnouncement } from './property-grid-types.js';

const MAX_LENGTH = 40;

type Messages = ReadonlyMap<string, PropertyRow>;
type Steps = readonly (readonly Edit[])[];

/** Every property row with a message, by id. */
export function getMessages(context: GridContext): Messages {
  const state = getState(context.host);
  return new Map(
    createRows({ ...context, state, all: true })
      .filter((row): row is PropertyRow => row.kind === 'property')
      .filter((row) => row.message)
      .map((row) => [row.id, row]),
  );
}

/**
 * Sends `war-validation-change` for what was written, and returns the
 * messages that were not there before the write.
 */
export function applyRevalidation(
  context: GridContext,
  steps: Steps,
  before: Messages,
): string[] {
  const after = getMessages(context);
  if (getHistoryOptions(context.host).revalidateOnUndo !== false)
    for (const { path } of steps.flat()) {
      const found = after.get(JSON.stringify(path));
      applyValidity(context, path, found?.message ?? '');
    }
  return [...after.values()]
    .filter((row) => before.get(row.id)?.message !== row.message)
    .map((row) => `${row.label}: ${row.message}`);
}

/** A short form of a new value; nothing for objects. */
function formatValue(value: unknown): string {
  if (typeof value === 'object') return '';
  const text = formatScalar(value);
  return text.length > MAX_LENGTH ? `${text.slice(0, MAX_LENGTH)}…` : text;
}

/** The name of a step; an item of a list is told with its position. */
function formatStepName(context: GridContext, step: readonly Edit[]): string {
  const name = formatStep(context.host, step);
  const list = step.length === 1 ? step[0]!.list : undefined;
  if (!list || getLabel(step)) return name;
  const position = list.index + 1;
  return context.text('propertyGridItemName', { name, position });
}

/** The built-in sentence. */
function formatDefault(
  context: GridContext,
  { kind, entry, errors }: WarPropertyAnnouncement,
  direction: 'undo' | 'redo',
  steps: Steps,
): string {
  const { text } = context;
  const undo = direction === 'undo';
  if (kind === 'empty')
    return text(
      undo ? 'propertyGridNothingToUndo' : 'propertyGridNothingToRedo',
    );
  if (kind === 'skipped') return text('propertyGridStepSkipped');
  const name = steps.map((step) => formatStepName(context, step)).join(', ');
  const [step] = steps;
  const isValue =
    entry?.changes.length === 1 && !step![0]!.list && !getLabel(step!);
  const value = isValue ? formatValue(entry.changes[0]!.newValue) : '';
  const key = undo ? 'propertyGridUndone' : 'propertyGridRedone';
  const said = text(value ? `${key}Value` : key, { name, value });
  return [said, ...errors].join('. ');
}

/**
 * The one announcement of an operation; `steps` are those taken, as stored.
 */
export function emitAnnouncement(
  context: GridContext,
  kind: WarPropertyAnnouncement['kind'],
  direction: 'undo' | 'redo',
  steps: Steps = [],
  errors: readonly string[] = [],
): void {
  const { host } = context;
  const options = getHistoryOptions(host);
  if (options.announce === false) return;
  const [step] = steps;
  const index = getState(host).past.length;
  const entry =
    steps.length === 1 ? createEntry(host, step!, direction, index) : undefined;
  const told = { kind, errors, ...(entry && { entry }) };
  let message = formatDefault(context, told, direction, steps);
  // Several panels may share one history: say which one this was.
  if (options.adapter && host.label) message = `${host.label}: ${message}`;
  try {
    message = options.announceFormatter?.(told) ?? message;
  } catch (error) {
    devWarn(host.localName, `announceFormatter threw: ${String(error)}`);
  }
  setMuted(host);
  getRegion(host).announce(message);
}
