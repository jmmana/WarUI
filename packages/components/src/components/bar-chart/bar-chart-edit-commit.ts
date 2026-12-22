import { bulkValue, editStack } from './bar-chart-edit-rules.js';
import type {
  WarBarChartChange,
  WarBarChartEditContext,
  WarBarChartValidation,
} from './bar-chart-edit-types.js';
import type { WarBarChartEditing } from './bar-chart-edit-types.js';
import type { Target, WarBarChartEditOptions } from './bar-chart-edit.js';

import type { EditController } from './bar-chart-edit.js';
import { computeConstrainedValue } from './bar-chart-edit-draft.js';
import { canEditTarget } from './bar-chart-edit-draft.js';
import { getDatumCategory } from './bar-chart-edit-rows.js';

/** Resolves whether a change passes validation. */
export async function resolveVerdict(
  c: EditController,
  context: WarBarChartEditContext,
): Promise<WarBarChartValidation> {
  const result = c.options.validate!(context);
  if (!(result instanceof Promise)) return result;
  const id = `${context.category}|${context.series}`;
  c.pending.add(id);
  c.host.emit('edit-pending', context);
  c.host.requestUpdate();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      result,
      new Promise<WarBarChartValidation>((resolve) => {
        timer = setTimeout(
          () => resolve({ reject: true, message: 'Validation timed out' }),
          c.options.validationTimeout ?? 10_000,
        );
      }),
    ]);
  } catch (error) {
    return { reject: true, message: String(error) };
  } finally {
    clearTimeout(timer);
    c.pending.delete(id);
    c.host.requestUpdate();
  }
}

/** Applies a validated edit to the data. */
export async function applyEdit(
  c: EditController,
  target: Target,
  value: number,
  options: WarBarChartEditOptions,
): Promise<boolean> {
  let context = c.context(target, value);
  if (c.options.validate && options.validate !== false) {
    // A synchronous verdict is applied before any await.
    let verdict: WarBarChartValidation | Promise<WarBarChartValidation> =
      resolveVerdict(c, context);
    verdict = await verdict;
    if (verdict === false || (typeof verdict === 'object' && verdict?.reject)) {
      c.message =
        (typeof verdict === 'object' && verdict.message) || 'Not allowed';
      c.host.emit('edit-rejected', { ...context, message: c.message });
      c.say('reject', { message: c.message });
      c.host.requestUpdate();
      return false;
    }
    if (typeof verdict === 'number') context = { ...context, value: verdict };
  }
  const changes = computeSpreadChanges(c, target, context.value);
  let next = c.rows();
  for (const change of changes) next = c.write(next, change);
  c.host.emit('edit-commit', { ...context, changes });
  c.push(next, changes, options.recordHistory !== false);
  c.say('commit', {
    ...context,
    value: c.host.format(context.value),
  });
  return true;
}

/** Finds the other selected bars that follow a bulk edit of the target. */
function getSelectedTargets(
  c: EditController,
  target: Target,
  names: string[],
): Target[] {
  const key = `${target.category}|${names[target.series]}`;
  const selected = c.host.selectedKeys;
  return selected.includes(key) && selected.length > 1
    ? selected
        .filter((k) => k !== key)
        .map((k) => {
          const [category = '', series = ''] = k.split('|');
          return { category, series: names.indexOf(series) };
        })
        .filter((t) => t.series >= 0 && canEditTarget(c, t))
    : [];
}

/** Resolves how a stack edit spreads over the other segments. */
function resolveStackMode(options: WarBarChartEditing) {
  return options.stackTotalLock
    ? options.stackEditMode === 'neighbor'
      ? 'neighbor'
      : 'redistribute'
    : (options.stackEditMode ?? 'grow');
}

/** Reads the value of every series of one category. */
function getStackValues(
  c: EditController,
  category: string,
  names: string[],
): number[] {
  return names.map((_, series) => c.valueOf({ category, series }));
}

/** Every bar a change touches: stack neighbours and selected bars. */
export function computeSpreadChanges(
  c: EditController,
  target: Target,
  value: number,
): WarBarChartChange[] {
  const options = c.options;
  const names = c.host.seriesNames;
  const previous = c.valueOf(target);
  const change = (t: Target, to: number): WarBarChartChange => ({
    category: t.category,
    series: names[t.series]!,
    previous: c.valueOf(t),
    value: to,
  });
  const mode = resolveStackMode(options);
  if (c.host.geometry.stacked && names.length > 1) {
    const values = getStackValues(c, target.category, names);
    return editStack(
      values,
      target.series,
      value,
      mode,
      options.segmentMin ?? 0,
    ).flatMap((to, series) =>
      to === values[series]
        ? []
        : [change({ category: target.category, series }, to)],
    );
  }
  const others = getSelectedTargets(c, target, names);
  return [
    change(target, value),
    ...others.map((t) =>
      change(
        t,
        computeConstrainedValue(
          c,
          t,
          bulkValue(
            c.valueOf(t),
            previous,
            value,
            options.bulkEditMode ?? 'delta',
          ),
          false,
        ),
      ),
    ),
  ];
}

/** Writes one change into a copy of the rows. */
export function applyChangeToRows(
  c: EditController,
  rows: unknown[],
  change: WarBarChartChange,
): unknown[] {
  const path = String(c.host.seriesKeys[c.seriesIndex(change.series)]).split(
    '.',
  );
  const set = (node: unknown, depth: number): unknown => ({
    ...(node as object),
    [path[depth]!]:
      depth === path.length - 1
        ? change.value
        : set((node as Record<string, unknown>)[path[depth]!], depth + 1),
  });
  return rows.map((row) =>
    getDatumCategory(c, row) === change.category ? set(row, 0) : row,
  );
}

/** Sets the value of a bar by category and series. */
export async function applyValueEdit(
  c: EditController,
  category: string,
  series: string | number | undefined,
  value: number,
  options: WarBarChartEditOptions = {},
): Promise<boolean> {
  const target = { category, series: c.seriesIndex(series) };
  if (!canEditTarget(c, target)) return false;
  return c.apply(
    target,
    computeConstrainedValue(c, target, value, false),
    options,
  );
}

/** Commits the pending drag or typed value. */
export async function applyEditCommit(
  c: EditController,
  value = c.draft?.value,
  options: WarBarChartEditOptions = {},
): Promise<boolean> {
  const draft = c.draft;
  if (!draft || value === undefined) return false;
  c.draft = undefined;
  c.typing = false;
  c.expand = undefined;
  c.host.requestUpdate();
  return c.apply(draft, value, options);
}
