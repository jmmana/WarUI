/** When the rules run: typing, leaving an editor, commits and new objects. */
import { getRegion } from './binding.js';
import { applyFlush, closeCheck } from './validation-async.js';
import {
  applyPruned,
  applyReset,
  applyRun,
  getTrigger,
  type Engine,
} from './validation-engine.js';
import { applyAnchors, applyEdited } from './validation-external.js';
import { emitCycles } from './validation-cycles.js';
import { getObject, getRows } from './validation-answers.js';
import { getRules } from './validation-run.js';
import { computeLength } from './validation-rules.js';
import { getWords } from './validation-text.js';

/** The row an element is in. */
export const getRowElement = (
  node: EventTarget | null | undefined,
): HTMLElement | null =>
  (node as Element | null | undefined)?.closest?.<HTMLElement>('[data-row]') ??
  null;

/** The path of the row an element is in. */
export function getRowPath(
  engine: Engine,
  node: EventTarget | null | undefined,
): string | undefined {
  const id = getRowElement(node)?.dataset['row'];
  const row = getRows(engine.core).find((one) => one.id === id);
  return row && engine.core.format(row.path);
}

const getRulesAt = (engine: Engine, path: string) => {
  const rows = getRows(engine.core);
  const row = rows.find((one) => engine.core.format(one.path) === path);
  return row && getRules(row, rows);
};

/** Cuts what is past a hard limit and says so. */
function applyLimit(
  engine: Engine,
  input: HTMLInputElement,
  path: string,
): void {
  const rules = getRulesAt(engine, path);
  const max = rules?.hardLimit ? rules.maxLength : undefined;
  if (
    max === undefined ||
    computeLength(input.value, rules!.lengthMode)! <= max
  )
    return;
  const parts =
    rules!.lengthMode === 'graphemes'
      ? [...new Intl.Segmenter().segment(input.value)].map((one) => one.segment)
      : input.value.split('');
  input.value = parts.slice(0, max).join('');
  getRegion(engine.core.grid).announce(
    getWords(engine.run.source, 'Truncated', { max }),
  );
}

function handleInput(engine: Engine, event: Event): void {
  const input = event.composedPath()[0] as HTMLInputElement;
  // While an input method composes, the text is not there yet.
  if ((event as InputEvent).isComposing || !input.matches?.('[part="editor"]'))
    return;
  const path = getRowPath(engine, input);
  if (path === undefined) return;
  if (input.type !== 'checkbox') applyLimit(engine, input, path);
  engine.blocked.delete(path);
  if (getTrigger(engine, path) !== 'change') return engine.redraw();
  const isNumber = input.type === 'number';
  const value =
    input.type === 'checkbox'
      ? input.checked
      : isNumber
        ? input.value === ''
          ? null
          : Number(input.value)
        : input.value;
  engine.overrides.set(path, value);
  applyRun(engine, [path], 'change');
}

/** A blur by the window keeps the focus where it was. */
function handleLeave(engine: Engine, event: FocusEvent): void {
  const row = getRowElement(event.composedPath()[0]);
  if (
    !row ||
    (event.relatedTarget && row.contains(event.relatedTarget as Node))
  )
    return;
  const path = getRowPath(engine, row);
  if (path === undefined) return;
  setTimeout(() => {
    const active = (engine.core.grid.renderRoot as ShadowRoot).activeElement;
    if (active && row.contains(active) && !engine.options.validateOnWindowBlur)
      return;
    engine.touched.add(path);
    if (!engine.blocked.has(path)) engine.overrides.delete(path);
    applyFlush(engine.checks, path);
    const trigger = getTrigger(engine, path);
    if (trigger === 'blur' || trigger === 'change')
      applyRun(engine, [path], 'blur');
    else engine.redraw();
  });
}

function handleCommit(engine: Engine, event: Event): void {
  const { key, source } = (
    event as CustomEvent<{ key: string; source?: string }>
  ).detail;
  const path = engine.core.format(key.split('.'));
  engine.version++;
  engine.overrides.delete(path);
  engine.blocked.delete(path);
  applyEdited(engine, path);
  const isUser = !source || source === 'user';
  // After the draw: the rows then have the new value.
  void engine.core.draw().then(() => {
    applyAnchors(engine);
    const trigger = getTrigger(engine, path);
    const isAsked = isUser
      ? trigger !== 'blur'
      : engine.options.validateProgrammatic !== false;
    if (trigger !== 'manual' && isAsked)
      applyRun(engine, [path], isUser ? 'commit' : 'programmatic');
    else engine.redraw();
  });
}

/** Starts over with a new object and runs again with new descriptors. */
function createDrawn(engine: Engine) {
  let object: object | undefined;
  let descriptors: unknown;
  let seen = 0;
  return (): void => {
    if (!engine.core.isReady()) return;
    const next = getObject(engine.core);
    const rules = engine.core.grid.descriptors;
    const isManual = engine.options.validationTrigger === 'manual';
    // A written value may arrive as a new copy of the same object.
    const isReplaced = next !== object && engine.version === seen;
    seen = engine.version;
    object = next;
    if (isReplaced) {
      descriptors = rules;
      applyReset(engine);
      emitCycles(engine.run);
      if (!isManual) applyRun(engine, 'all', 'initial');
      return engine.redraw();
    }
    if (descriptors !== rules) {
      descriptors = rules;
      if (!isManual) return void applyRun(engine, 'all', 'rules');
    }
    applyPruned(engine);
    engine.redraw();
  };
}

/** Listens to the grid; the result takes the listeners away. */
export function createTriggers(engine: Engine): void {
  const { grid } = engine.core;
  const root = grid.renderRoot as ShadowRoot;
  const input = (event: Event) => handleInput(engine, event);
  const leave = (event: Event) => handleLeave(engine, event as FocusEvent);
  const commit = (event: Event) => handleCommit(engine, event);
  root.addEventListener('input', input);
  root.addEventListener('compositionend', input);
  root.addEventListener('focusout', leave);
  grid.addEventListener('war-value-change', commit);
  engine.core.add({
    drawn: createDrawn(engine),
    destroyed: () => {
      root.removeEventListener('input', input);
      root.removeEventListener('compositionend', input);
      root.removeEventListener('focusout', leave);
      grid.removeEventListener('war-value-change', commit);
      for (const path of [...engine.checks.jobs.keys()])
        closeCheck(engine.checks, path);
    },
  });
}
