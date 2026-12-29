/** The methods that ask what the rules say and that change what shows. */
import { getRegion } from './binding.js';
import { getState } from './grid-state.js';
import { isAnyPending, isPendingPath } from './validation-async.js';
import { closeDraft } from './validation-commit.js';
import {
  applyRun,
  computeAll,
  formatResult,
  getBlocking,
  getVisible,
  isDirtyPath,
  type Engine,
} from './validation-engine.js';
import {
  applyEdited,
  closeErrors,
  createExternal,
  type WarExternalError,
  type WarSetErrorsOptions,
} from './validation-external.js';
import { getRows } from './validation-answers.js';
import { getMessageId } from './validation-message-view.js';
import { getWords } from './validation-text.js';
import { type WarValidationSeverity } from './validation-rule-types.js';

export interface WarErrorFilter {
  readonly severity?: WarValidationSeverity;
  readonly pathPrefix?: string;
  readonly source?: string;
}

function getValidationState(engine: Engine) {
  const all = computeAll(engine);
  const count = (severity: WarValidationSeverity) =>
    all.filter((item) => item.severity === severity).length;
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
  const isBroken = all.some((item) =>
    getBlocking(engine).includes(item.severity),
  );
  return {
    valid: isBroken
      ? false
      : isAnyPending(engine.checks)
        ? ('pending' as const)
        : true,
    errorCount: count('error'),
    warningCount: count('warning'),
    infoCount: count('info'),
    hiddenCount: all.filter((item) => !visible.has(item.path)).length,
    submitAttempted: engine.isSubmitted,
    properties,
  };
}

/** The methods that ask. */
export function createQueries(engine: Engine) {
  return {
    /** `true`, `false` or `'pending'`, shown or not. */
    isValid: () => getValidationState(engine).valid,
    getValidationState: () => getValidationState(engine),
    getErrors({ severity, pathPrefix, source }: WarErrorFilter = {}) {
      return computeAll(engine)
        .filter(
          (item) =>
            (severity
              ? item.severity === severity
              : item.severity !== 'info') &&
            (!pathPrefix || item.path.startsWith(pathPrefix)) &&
            (!source || item.source === source),
        )
        .map(formatResult);
    },
    /** The id of the messages of a path, for the editors the grid does not own. */
    getMessageElementId(path: string): string | undefined {
      const box = engine.core.grid.shadowRoot?.querySelector(
        '[data-validation="messages"]',
      );
      if (!box) return undefined;
      const prefix = box.id.slice(0, box.id.indexOf('-', 'war-'.length));
      return getMessageId({ prefix }, path);
    },
  };
}

/** Errors from outside, and edits given up. */
function createInjection(engine: Engine) {
  return {
    setErrors(
      results: readonly WarExternalError[],
      options: WarSetErrorsOptions = {},
    ): void {
      const {
        source = 'server',
        clearOnEdit = true,
        mode = 'replace',
        focusFirst,
      } = options;
      if (mode === 'replace')
        engine.external = engine.external.filter(
          (one) => one.item.source !== source,
        );
      engine.external.push(
        ...results.map((one) =>
          createExternal(engine, one, source, clearOnEdit),
        ),
      );
      engine.redraw();
      const message = getWords(engine.run.source, 'Injected', {
        count: results.length,
        source,
      });
      getRegion(engine.core.grid).announce(message);
      if (focusFirst)
        void engine.core
          .draw()
          .then(() =>
            engine.core.grid.shadowRoot
              ?.querySelector<HTMLElement>(
                '[data-severity="error"] [part="editor"]',
              )
              ?.focus(),
          );
    },
    cancelEdit(path?: string): void {
      for (const one of path === undefined ? [...engine.blocked] : [path]) {
        closeDraft(engine, one);
        applyEdited(engine, one);
      }
    },
  };
}

/** The methods that change what shows. */
export function createCommands(engine: Engine) {
  return {
    /** Removes what is shown; the next trigger brings it back. */
    clearErrors(path?: string, source?: string): void {
      closeErrors(engine, path, source);
      engine.redraw();
    },
    markAllTouched(): void {
      for (const row of getRows(engine.core))
        engine.touched.add(engine.core.format(row.path));
      engine.isSubmitted = true;
      applyRun(engine, 'all', 'manual');
    },
    /** Forgets touched, dirty and submitted; no value changes. */
    resetValidationState(): void {
      engine.touched.clear();
      engine.isSubmitted = false;
      for (const row of getRows(engine.core))
        engine.initial.set(engine.core.format(row.path), row.value);
      engine.redraw();
    },
    ...createInjection(engine),
  };
}
