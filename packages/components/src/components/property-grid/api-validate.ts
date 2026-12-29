/** The validation of the API: the rules of `validation`, their UI and methods. */
import type { Core } from './api-core.js';
import type { createNavigation } from './api-navigate.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { getRegion } from './binding.js';
import { getWords } from './validation-text.js';
import { setApiMessages } from './api-messages.js';
import { closeChecks } from './validation-async.js';
import {
  createChrome,
  renderChrome,
  createHighlight,
  type Chrome,
} from './validation-chrome.js';
import { createGuard } from './validation-commit.js';
import {
  applyRun,
  computeAll,
  formatResult,
  getBlocking,
  getVisible,
  type Engine,
} from './validation-engine.js';
import {
  createShortcuts,
  focusError,
  focusStep,
  getErrorPaths,
  type Navigator,
} from './validation-navigate.js';
import { handlePending, handleSubmit } from './validation-submit.js';
import { renderSummaryPanel, type Summary } from './validation-summary.js';
import { createTriggers } from './validation-triggers.js';
import { renderValidation } from './validation-view.js';
import { type View } from './validation-message-view.js';
import { type WarValidationResult } from './validation-rule-types.js';
import { createQueries, createCommands } from './api-validation-queries.js';

export interface ValidationResult {
  readonly valid: boolean;
  readonly pending: boolean;
  readonly results: readonly WarValidationResult[];
  /** The errors and warnings, with `''` as the path of the object. */
  readonly errors: readonly {
    readonly path: string;
    readonly message: string;
    readonly severity: 'error' | 'warning';
  }[];
}

interface Parts {
  readonly engine: Engine;
  readonly nav: Navigator;
}

let grids = 0;

function createEngine(core: Core): Engine {
  const options = core.options.validation ?? {};
  const overrides = new Map<string, unknown>();
  const source = {
    options,
    locale: () => core.context().locale,
    text: core.context().text,
  };
  const emit: Core['emitter']['emit'] = (type, detail) =>
    core.emitter.emit(type, detail);
  const emitError = (path: string, error: unknown) =>
    void emit('validatorError', { path, error });
  const run = {
    core,
    options,
    source: {
      ...source,
      text: (key: string, values?: MessageValues) =>
        core.context().text(key, values),
    },
    overrides,
    emitError,
  };
  const engine: Engine = {
    core,
    options,
    validators: core.options.validators ?? {},
    run,
    checks: { run, jobs: new Map(), emit, changed: () => engine.redraw() },
    emit,
    overrides,
    blocked: new Set(),
    shown: new Map(),
    external: [],
    server: [],
    touched: new Set(),
    initial: new Map(),
    isSubmitted: false,
    version: 0,
    redraw: () => undefined,
  };
  return engine;
}

/** Draws after each draw of the grid and tells when validity changed. */
function createPainter(parts: Parts, retry: () => void): void {
  const { engine, nav } = parts;
  const view: View = {
    engine,
    prefix: `war-pv${++grids}`,
    expanded: new Set(),
    required: new Map(),
    levels: new Map(),
  };
  const chrome: Chrome = createChrome(view, retry);
  const summary: Summary = { nav, isAll: false };
  let said = '';
  const paint = (): void => {
    if (!engine.core.isReady() || !engine.core.grid.shadowRoot) return;
    renderValidation(view);
    renderChrome(chrome);
    renderSummaryPanel(summary);
    const visible = getVisible(engine);
    const state = JSON.stringify(
      visible.map((item) => [item.path, item.ruleId, item.severity]),
    );
    if (state === said) return;
    said = state;
    const valid = !visible.some((item) =>
      getBlocking(engine).includes(item.severity),
    );
    engine.emit('validationChange', { valid, source: 'api' });
  };
  let isWaiting = false;
  engine.redraw = () => {
    if (isWaiting) return;
    isWaiting = true;
    engine.core.grid.requestUpdate();
    void engine.core.grid.updateComplete.then(() => {
      isWaiting = false;
      paint();
    });
  };
  engine.core.add({ drawn: () => queueMicrotask(paint) });
}

/** Commits of the grid wait for what `validate` waits for. */
function createManual(engine: Engine): void {
  const { grid } = engine.core;
  const apply = grid.apply.bind(grid);
  grid.apply = async () => {
    const isBlocked = computeAll(engine).some(
      (item) =>
        (item.path === '' || !['local', 'async'].includes(item.source)) &&
        getBlocking(engine).includes(item.severity),
    );
    return isBlocked ? false : apply();
  };
  engine.core.add({ destroyed: () => void (grid.apply = apply) });
}

/** Says how a check with the server ended. */
function emitOutcome(engine: Engine, { results }: ValidationResult): void {
  const count = (severity: string) =>
    results.filter((one) => one.severity === severity).length;
  const errors = count('error');
  const warnings = count('warning');
  const { source } = engine.run;
  getRegion(engine.core.grid).announce(
    errors || warnings
      ? getWords(source, 'Counts', { errors, warnings })
      : getWords(source, 'NoIssues'),
  );
}

/** `validate` shares what already runs; a failed one focuses what to fix. */
function createSubmit({ engine, nav }: Parts) {
  let running: Promise<ValidationResult> | undefined;
  const handle = async ({
    focusFirstInvalid = false,
  } = {}): Promise<ValidationResult> => {
    running ??= handleSubmit(engine).finally(() => (running = undefined));
    const result = await running;
    await engine.core.draw();
    const isServer = Boolean(engine.options.asyncObjectValidators?.length);
    if (isServer) emitOutcome(engine, result);
    engine.emit('objectValidationComplete', {
      valid: result.valid,
      results: result.results,
    });
    const [first] = getErrorPaths(engine);
    const options = engine.options.summary;
    if (result.valid || first === undefined) return result;
    if (focusFirstInvalid) await focusError(nav, first);
    else if (options?.focusOnSubmit || (isServer && options?.enabled)) {
      const panel = options.container ?? engine.core.grid.shadowRoot!;
      panel
        .querySelector<HTMLElement>('[data-validation="summary"] h3')
        ?.focus();
    }
    return result;
  };
  return handle;
}

/** One path, with the rules that read it. */
function createOne(engine: Engine, core: Core) {
  return async (path: string): Promise<ValidationResult> => {
    engine.touched.add(path);
    engine.checks.jobs.delete(path);
    applyRun(engine, [path], 'submit');
    await handlePending(engine);
    await core.draw();
    const dependents = (engine.options.crossPropertyRules ?? []).filter(
      (rule) => rule.dependsOn.includes(path),
    );
    const paths = new Set([
      path,
      ...dependents.flatMap((rule) => rule.dependsOn),
    ]);
    const results = computeAll(engine)
      .filter((item) => paths.has(item.path))
      .map(formatResult);
    const valid = !results.some((one) =>
      getBlocking(engine).includes(one.severity),
    );
    const errors = results.filter(
      (one) => one.severity !== 'info',
    ) as unknown as ValidationResult['errors'];
    return { valid, pending: false, results, errors };
  };
}

/** The validation methods of the API. */
export function createValidation(
  core: Core,
  { focusProperty }: ReturnType<typeof createNavigation>,
) {
  setApiMessages();
  const engine = createEngine(core);
  const nav: Navigator = { engine, focusProperty, current: undefined };
  const validate = createSubmit({ engine, nav });
  createTriggers(engine);
  createGuard(engine);
  createManual(engine);
  createPainter({ engine, nav }, () => void validate());
  const stops = [createHighlight(engine), createShortcuts(nav)];
  core.add({
    destroyed: () => {
      if (core.grid.isConnected) return;
      closeChecks(engine.checks);
      stops.forEach((stop) => stop());
    },
  });
  if (core.isReady()) core.grid.requestUpdate();
  return {
    validate,
    validateAsync: validate,
    validateProperty: createOne(engine, core),
    ...createQueries(engine),
    ...createCommands(engine, () => focusError(nav, getErrorPaths(engine)[0]!)),
    focusNextError: () => focusStep(nav, 1),
    focusPreviousError: () => focusStep(nav, -1),
  };
}
