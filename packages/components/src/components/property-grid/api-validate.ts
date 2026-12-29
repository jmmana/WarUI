/** The validation of the API: the rules of `validation`, their UI and methods. */
import type { Core } from './api-core.js';
import type { createNavigation } from './api-navigate.js';
import { setApiMessages } from './api-messages.js';
import { getRegion } from './binding.js';
import { getState } from './grid-state.js';
import { closeChecks, isAnyPending, isPendingPath } from './validation-async.js';
import { createChrome, renderChrome, createHighlight, type Chrome } from './validation-chrome.js';
import { closeDraft, createGuard } from './validation-commit.js';
import {
  applyRun,
  computeAll,
  formatResult,
  getBlocking,
  getVisible,
  isDirtyPath,
  type Engine,
} from './validation-engine.js';
import { applyEdited, closeErrors, createExternal, type WarExternalError, type WarSetErrorsOptions } from './validation-external.js';
import { createShortcuts, focusError, focusStep, getErrorPaths, type Navigator } from './validation-navigate.js';
import { getRows } from './validation-run.js';
import { handlePending, handleSubmit } from './validation-submit.js';
import { renderSummaryPanel, type Summary } from './validation-summary.js';
import { createTriggers } from './validation-triggers.js';
import { getMessageId, renderValidation, type View } from './validation-view.js';
import { getWords } from './validation-text.js';
import type { WarValidationResult, WarValidationSeverity } from './validation-rule-types.js';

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

export interface WarErrorFilter {
  readonly severity?: WarValidationSeverity;
  readonly pathPrefix?: string;
  readonly source?: string;
}

interface Parts {
  readonly engine: Engine;
  readonly nav: Navigator;
}

let grids = 0;

function createEngine(core: Core): Engine {
  const options = core.options.validation ?? {};
  const overrides = new Map<string, unknown>();
  const source = { options, locale: () => core.context().locale, text: core.context().text };
  const emit = (type: string, detail: Record<string, unknown>) =>
    core.emitter.emit(type as 'validationChange', detail as never);
  const emitError = (path: string, error: unknown) => void emit('validatorError', { path, error });
  const run = { core, options, source: { ...source, text: (key: string, values?: never) => core.context().text(key, values) }, overrides, emitError };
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
    const state = JSON.stringify(visible.map((item) => [item.path, item.ruleId, item.severity]));
    if (state === said) return;
    said = state;
    const valid = !visible.some((item) => getBlocking(engine).includes(item.severity));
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
      (item) => item.path === '' && getBlocking(engine).includes(item.severity),
    );
    return isBlocked ? false : apply();
  };
  engine.core.add({ destroyed: () => void (grid.apply = apply) });
}

function getValidationState(engine: Engine) {
  const all = computeAll(engine);
  const count = (severity: WarValidationSeverity) => all.filter((item) => item.severity === severity).length;
  const properties: Record<string, object> = {};
  const { drafts } = getState(engine.core.grid);
  const visible = new Set(getVisible(engine).map((item) => item.path));
  for (const row of getRows(engine.core)) {
    const path = engine.core.format(row.path);
    properties[path] = {
      touched: engine.touched.has(path),
      dirty: isDirtyPath(engine, path),
      validating: isPendingPath(engine.checks, path),
      draftValue: drafts.get(row.id)?.text,
      invalid: visible.has(path),
    };
  }
  const isBroken = all.some((item) => getBlocking(engine).includes(item.severity));
  return {
    valid: isBroken ? false : isAnyPending(engine.checks) ? ('pending' as const) : true,
    errorCount: count('error'),
    warningCount: count('warning'),
    infoCount: count('info'),
    hiddenCount: all.filter((item) => !visible.has(item.path)).length,
    submitAttempted: engine.isSubmitted,
    properties,
  };
}

/** `validate` shares what already runs; a failed one focuses what to fix. */
function createSubmit({ engine, nav }: Parts) {
  let running: Promise<ValidationResult> | undefined;
  const handle = async ({ focusFirstInvalid = false } = {}): Promise<ValidationResult> => {
    running ??= handleSubmit(engine).finally(() => (running = undefined));
    const result = await running;
    await engine.core.draw();
    engine.emit('objectValidationComplete', { valid: result.valid, results: result.results });
    const [first] = getErrorPaths(engine);
    const options = engine.options.summary;
    if (result.valid || first === undefined) return result;
    if (focusFirstInvalid) await focusError(nav, first);
    else if (options?.focusOnSubmit) {
      const panel = options.container ?? engine.core.grid.shadowRoot!;
      panel.querySelector<HTMLElement>('[data-validation="summary"] h3')?.focus();
    }
    return result;
  };
  return handle;
}

function createQueries(engine: Engine) {
  return {
    /** `true`, `false` or `'pending'`, shown or not. */
    isValid: () => getValidationState(engine).valid,
    getValidationState: () => getValidationState(engine),
    getErrors({ severity, pathPrefix, source }: WarErrorFilter = {}) {
      return computeAll(engine)
        .filter(
          (item) =>
            (severity ? item.severity === severity : item.severity !== 'info') &&
            (!pathPrefix || item.path.startsWith(pathPrefix)) &&
            (!source || item.source === source),
        )
        .map(formatResult);
    },
    /** The id of the messages of a path, for the editors the grid does not own. */
    getMessageElementId(path: string): string | undefined {
      const box = engine.core.grid.shadowRoot?.querySelector('[data-validation="messages"]');
      if (!box) return undefined;
      const prefix = box.id.slice(0, box.id.indexOf('-', 'war-'.length));
      return getMessageId({ prefix }, path);
    },
  };
}

function createCommands(engine: Engine) {
  return {
    /** Removes what is shown; the next trigger brings it back. */
    clearErrors(path?: string, source?: string): void {
      closeErrors(engine, path, source);
      engine.redraw();
    },
    markAllTouched(): void {
      for (const row of getRows(engine.core)) engine.touched.add(engine.core.format(row.path));
      engine.isSubmitted = true;
      applyRun(engine, 'all', 'manual');
    },
    /** Forgets touched, dirty and submitted; no value changes. */
    resetValidationState(): void {
      engine.touched.clear();
      engine.isSubmitted = false;
      for (const row of getRows(engine.core)) engine.initial.set(engine.core.format(row.path), row.value);
      engine.redraw();
    },
    setErrors(results: readonly WarExternalError[], options: WarSetErrorsOptions = {}): void {
      const { source = 'server', clearOnEdit = true, mode = 'replace', focusFirst } = options;
      if (mode === 'replace') engine.external = engine.external.filter((one) => one.item.source !== source);
      engine.external.push(...results.map((one) => createExternal(engine, one, source, clearOnEdit)));
      engine.redraw();
      const message = getWords(engine.run.source, 'Injected', { count: results.length, source });
      getRegion(engine.core.grid).announce(message);
      if (focusFirst) void engine.core.draw().then(() => engine.core.grid.shadowRoot?.querySelector<HTMLElement>('[data-severity="error"] [part="editor"]')?.focus());
    },
    cancelEdit(path?: string): void {
      for (const one of path === undefined ? [...engine.blocked] : [path]) {
        closeDraft(engine, one);
        applyEdited(engine, one);
      }
    },
  };
}

/** The validation methods of the API. */
export function createValidation(core: Core, { focusProperty }: ReturnType<typeof createNavigation>) {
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
    async validateProperty(path: string): Promise<ValidationResult> {
      engine.touched.add(path);
      engine.checks.jobs.delete(path);
      applyRun(engine, [path], 'submit');
      await handlePending(engine);
      await core.draw();
      const dependents = (engine.options.crossPropertyRules ?? []).filter((rule) => rule.dependsOn.includes(path));
      const paths = new Set([path, ...dependents.flatMap((rule) => rule.dependsOn)]);
      const results = computeAll(engine).filter((item) => paths.has(item.path)).map(formatResult);
      const valid = !results.some((one) => getBlocking(engine).includes(one.severity));
      const errors = results.filter((one) => one.severity !== 'info') as unknown as ValidationResult['errors'];
      return { valid, pending: false, results, errors };
    },
    ...createQueries(engine),
    ...createCommands(engine),
    focusNextError: () => focusStep(nav, 1),
    focusPreviousError: () => focusStep(nav, -1),
  };
}
