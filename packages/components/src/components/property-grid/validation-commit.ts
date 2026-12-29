/** What happens to a value the rules refuse (F10) or still check (F19). */
import type { ChangeAnswer } from './api-core.js';
import { formatKeys } from './api-change.js';
import { getRegion } from './binding.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { WarPropertyGrid } from './war-property-grid.js';
import { getState } from './grid-state.js';
import { formatScalar } from './property-infer.js';
import type { ChangeDecision, ProposedChange } from './property-grid-types.js';
import { closeCheck, isPendingPath } from './validation-async.js';
import {
  applyAsync,
  applyRun,
  formatResult,
  getBlocking,
  getDescriptor,
  type Engine,
} from './validation-engine.js';
import { computeFound } from './validation-run.js';
import { getRows, type Item } from './validation-answers.js';
import { getValue } from './validation-set-rules.js';
import { getWords } from './validation-text.js';
import { getRowElement } from './validation-triggers.js';

type Answer = ChangeAnswer;
type Hook = (change: ProposedChange) => Answer;

interface Attempt {
  readonly engine: Engine;
  readonly path: string;
  readonly value: unknown;
  readonly errors: readonly Item[];
}

const alerts = new WeakMap<WarPropertyGrid, LiveRegionController>();

/** Says a refused value at once, and only once. */
function emitAlert(
  grid: WarPropertyGrid,
  message: string,
  notice: string,
): void {
  let alert = alerts.get(grid);
  if (!alert) {
    alert = new LiveRegionController(grid, { politeness: 'assertive' });
    alerts.set(grid, alert);
  }
  // After the grid's own refusal has queued its polite message.
  setTimeout(() => {
    getRegion(grid).clear();
    if (notice) getRegion(grid).announce(notice);
    alert.announce(message);
  });
}

/** The keep of the draft: the text stays with its message. */
function applyBlocked({ engine, path, value, errors }: Attempt): void {
  const { grid } = engine.core;
  const behavior = engine.options.invalidCommitBehavior ?? 'keep-editing';
  const id = JSON.stringify(engine.core.getKeys(path));
  const row = getRowElement((grid.renderRoot as ShadowRoot).activeElement);
  // After the hook answered: a refusal may set a draft of its own.
  queueMicrotask(() => {
    const { drafts } = getState(grid);
    let notice = '';
    if (behavior === 'revert') {
      drafts.delete(id);
      const label = getDescriptor(engine, path)?.label;
      notice = getWords(engine.run.source, 'Reverted', {
        label: typeof label === 'string' ? label : path,
      });
    } else {
      // Added with the draft: a draw without one drops the refused value.
      engine.overrides.set(path, value);
      engine.blocked.add(path);
      drafts.set(id, { text: formatScalar(value), message: errors[0]!.text() });
    }
    emitAlert(grid, errors[0]!.text(), notice);
    engine.touched.add(path);
    applyRun(engine, [path], 'commit');
    if (behavior === 'keep-editing' && row?.dataset['row'] === id)
      setTimeout(() =>
        row.querySelector<HTMLElement>('[part="editor"]')?.focus(),
      );
  });
  engine.emit('commitBlocked', {
    path,
    value,
    errors: errors.map(formatResult),
  });
}

/** The errors of the value, as if it were in the object. */
function computeErrors(engine: Engine, path: string, value: unknown): Item[] {
  const had = engine.overrides.has(path);
  const before = engine.overrides.get(path);
  engine.overrides.set(path, value);
  const found = computeFound(engine.run).get(path) ?? [];
  if (had) engine.overrides.set(path, before);
  else engine.overrides.delete(path);
  const own = new Set(
    (engine.options.crossPropertyRules ?? []).map(
      (rule) => rule.ruleId ?? 'cross',
    ),
  );
  // A rule about two fields has to let one of them change.
  return found.filter(
    (item) =>
      !own.has(item.ruleId) &&
      item.ruleId !== 'constraint' &&
      getBlocking(engine).includes(item.severity),
  );
}

const handleRefusal = (attempt: Attempt): ChangeDecision => {
  applyBlocked(attempt);
  return { reject: attempt.errors[0]!.text() };
};

/** Waits, refuses or lets through a value whose checks still run. */
function applyPending(
  engine: Engine,
  path: string,
  value: unknown,
  accepted: ChangeDecision | undefined,
): Answer {
  const rows = engine.core.rows();
  const row = rows.find(
    (one) => one.kind === 'property' && engine.core.format(one.path) === path,
  );
  const validators =
    row?.kind === 'property'
      ? row.descriptor.validation?.asyncValidators
      : undefined;
  const policy = engine.options.pendingCommitPolicy ?? 'wait';
  if (!validators?.length || policy === 'allow') return accepted;
  engine.overrides.set(path, value);
  applyAsync(engine, path, computeFound(engine.run));
  engine.overrides.delete(path);
  const job = engine.checks.jobs.get(path);
  if (!job) return accepted;
  const decide = (
    items: readonly Item[] | undefined,
  ): ChangeDecision | undefined => {
    if (!items) return { reject: getWords(engine.run.source, 'InProgress') };
    const errors = items.filter((item) =>
      getBlocking(engine).includes(item.severity),
    );
    return errors.length
      ? handleRefusal({ engine, path, value, errors })
      : accepted;
  };
  if (job.items) return decide(job.items);
  if (policy === 'block')
    return { reject: getWords(engine.run.source, 'InProgress') };
  getRegion(engine.core.grid).announce(
    getWords(engine.run.source, 'InProgress'),
  );
  job.start?.();
  return job.done.then(decide);
}

/** Asks the listeners of `beforeCommit`, then the rules. */
function handleCommit(
  engine: Engine,
  change: ProposedChange,
  previous: Hook,
): Answer {
  const path = formatKeys(engine.core, change.path);
  let value = change.next;
  const event = engine.emit('beforeCommit', {
    path,
    oldValue: change.prev,
    newValue: value,
    setValue: (next: unknown) => void (value = next),
  });
  if (event.defaultPrevented)
    return {
      reject: engine.core.context().text('propertyGridChangeCancelled'),
    };
  const proceed = (decision: ChangeDecision | undefined): Answer => {
    if (typeof decision === 'object' && 'reject' in decision) return decision;
    if (decision === 'reject') return decision;
    const next = typeof decision === 'object' ? decision.value : value;
    const errors = computeErrors(engine, path, next);
    if (errors.length)
      return handleRefusal({ engine, path, value: next, errors });
    const accepted = Object.is(next, change.next) ? undefined : { value: next };
    return applyPending(engine, path, next, accepted);
  };
  const answer = previous({ ...change, next: value });
  return typeof (answer as PromiseLike<unknown> | undefined)?.then ===
    'function'
    ? (answer as PromiseLike<ChangeDecision | undefined>).then(proceed)
    : proceed(answer as ChangeDecision | undefined);
}

/** `Escape` drops a refused draft; `Tab` stays in it. */
function handleKey(engine: Engine, event: KeyboardEvent): void {
  const row = getRowElement(event.composedPath()[0]);
  const id = row?.dataset['row'];
  if (!id) return;
  const path = [...engine.blocked, ...engine.checks.jobs.keys()].find(
    (one) => JSON.stringify(engine.core.getKeys(one)) === id,
  );
  if (path === undefined) return;
  const isHeld =
    engine.blocked.has(path) &&
    (engine.options.invalidCommitBehavior ?? 'keep-editing') === 'keep-editing';
  if (event.key === 'Tab' && isHeld) return event.preventDefault();
  if (event.key !== 'Escape') return;
  if (!engine.blocked.has(path) && !isPendingPath(engine.checks, path)) return;
  if (engine.options.escapeCancels === false && !engine.blocked.has(path))
    return;
  event.preventDefault();
  event.stopPropagation();
  closeDraft(engine, path);
  row.focus();
}

/** Cancels the refused or waiting edit of a path: the last value comes back. */
export function closeDraft(engine: Engine, path: string): void {
  const id = JSON.stringify(engine.core.getKeys(path));
  closeCheck(engine.checks, path);
  getState(engine.core.grid).drafts.delete(id);
  engine.blocked.delete(path);
  engine.overrides.delete(path);
  const editor = engine.core
    .element(id)
    ?.querySelector<HTMLInputElement>('input[part="editor"]');
  if (editor && editor.type !== 'checkbox')
    editor.value = formatScalar(getValue(engine.run, path));
  applyRun(engine, [path], 'cancel');
}

/** Puts the rules around the hook of the grid. */
export function createGuard(engine: Engine): void {
  const { grid } = engine.core;
  engine.core.guard = {
    // Asked before the grid's own rules, so that nothing is written.
    isFirst: () =>
      engine.core.options.validation !== undefined ||
      getRows(engine.core).some((row) => row.descriptor.validation),
    apply: (change, previous) => handleCommit(engine, change, previous),
  };
  const key = (event: Event) => handleKey(engine, event as KeyboardEvent);
  grid.renderRoot.addEventListener('keydown', key, true);
  engine.core.add({
    destroyed: () => grid.renderRoot.removeEventListener('keydown', key, true),
  });
}
