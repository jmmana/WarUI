import type {
  CodeDiagnostic,
  WarCodeViewAction,
  WarCodeViewDiagnosticsDetail,
} from './code-view-types.js';
import type { CodeViewHost } from './code-view-host.js';
import { getSummaryText } from './code-view-chrome.js';
import {
  normalizeDiagnostics,
  summarizeDiagnostics,
} from './code-view-constants.js';
import { getEngine, loadEngine } from './code-view-engine.js';

/** Runs the built-in checks and the validator now. */
export async function applyRevalidation(host: CodeViewHost): Promise<void> {
  clearTimeout(host.validateTimer);
  await handleEngineValidation(host);
}

/** Runs the checks once the engine is in; without it only the host validator can run. */
async function handleEngineValidation(host: CodeViewHost): Promise<void> {
  if (!getEngine(host)) await loadEngine(host);
  await handleValidationRun(host);
}

/** Rebuild diagnostics for the code view. */
export function updateDiagnostics(host: CodeViewHost): void {
  const all = normalizeDiagnostics(
    [...(host.diagnostics ?? []), ...host.auto],
    host.rawLines,
  );
  const limit = { error: 0, warning: 1, info: 2 }[host.minSeverity as string];
  const merged =
    limit === undefined
      ? all
      : all.filter(
          (d) => ({ error: 0, warning: 1, info: 2 })[d.severity] <= limit,
        );
  host.hiddenProblems = all.length - merged.length;
  host.merged = merged;
  host.byLine = new Map();
  for (const d of merged) {
    const list = host.byLine.get(d.line) ?? [];
    list.push(d);
    host.byLine.set(d.line, list);
  }
  const checkable = hasBuiltinChecks(host) && !host.noBuiltinChecks;
  if (host.isValidateRunning) host.status = 'checking';
  else if (merged.some((d) => d.severity !== 'info')) host.status = 'issues';
  else if (merged.length && !checkable && !host.validator)
    host.status = 'issues';
  else if (checkable || host.validator ? host.isCheckedOnce : false)
    host.status = 'valid';
  else host.status = merged.length ? 'issues' : 'unchecked';
  const key = JSON.stringify([merged, host.status]);
  if (key !== host.lastDiagKey) {
    const first = host.lastDiagKey === '';
    host.lastDiagKey = key;
    if (!first || merged.length)
      queueMicrotask(() => {
        const s = summarizeDiagnostics(merged);
        host.emit<WarCodeViewDiagnosticsDetail>(
          'code-view-diagnostics-change',
          {
            diagnostics: merged,
            errors: s.errors,
            warnings: s.warnings,
            infos: s.infos,
            status: host.status,
          },
        );
        if (!host.streaming && (s.errors || s.warnings))
          host.live.announce(getSummaryText(host));
      });
  }
}

/** Problem actions for the code view. */
export function getProblemActions(
  host: CodeViewHost,
  d: CodeDiagnostic,
): readonly WarCodeViewAction[] {
  if (!host.diagnosticActions) return [];
  try {
    const list: unknown = host.diagnosticActions(d);
    return Array.isArray(list)
      ? (list as WarCodeViewAction[])
          .filter(
            (a) =>
              !!a && typeof a.id === 'string' && typeof a.label === 'string',
          )
          .slice(0, 5)
      : [];
  } catch {
    return [];
  }
}

/** Schedule validation for the code view. */
export function applyValidationSchedule(host: CodeViewHost): void {
  if (!host.validateOnChange) return;
  clearTimeout(host.validateTimer);
  // The engine schedules it again when it arrives.
  if (host.streaming || (!getEngine(host) && !host.isEngineFailed)) return;
  host.validateTimer = setTimeout(
    () => void handleValidationRun(host),
    Math.max(0, host.validateDelay),
  );
}

/** Has builtin checks for the code view. */
export function hasBuiltinChecks(host: CodeViewHost): boolean {
  return !!getEngine(host) && isCheckableLanguage(host);
}

/** True for the languages that have built-in checks. */
export function isCheckableLanguage(host: CodeViewHost): boolean {
  const id = host.langDef.id;
  return (
    host.langDef.family === 'sql' ||
    id === 'json' ||
    id === 'jsonc' ||
    id === 'jsonl' ||
    id === 'python' ||
    id === 'csharp'
  );
}

/** Runs the built-in checks and the validator hook now instead of after the delay. */
export function handleValidationNow(host: CodeViewHost): Promise<void> {
  clearTimeout(host.validateTimer);
  return handleEngineValidation(host);
}

/** Run validation for the code view. */
export async function handleValidationRun(host: CodeViewHost): Promise<void> {
  const text = host.visible;
  const run = ++host.validateRun;
  host.abort?.abort();
  host.abort = new AbortController();
  host.lastValidated = text;
  let auto: CodeDiagnostic[] = [];
  if (!host.noBuiltinChecks && hasBuiltinChecks(host))
    auto = getEngine(host)!.validate(text, {
      language: host.langDef.id,
      streaming: host.streaming,
    }).diagnostics;
  if (host.validator) {
    host.isValidateRunning = true;
    host.requestUpdate();
    try {
      const out = await host.validator(text, {
        language: host.langDef.id,
        dialect: host.dialect,
        diagnostics: auto,
        signal: host.abort.signal,
      });
      if (run !== host.validateRun) return;
      const list = Array.isArray(out)
        ? out
        : (out as { diagnostics?: unknown } | null | undefined)?.diagnostics;
      auto = [...auto, ...normalizeDiagnostics(list, host.rawLines)];
    } catch (error) {
      if (run !== host.validateRun) return;
      host.emit('code-view-render-error', { source: 'validator', error });
    }
    host.isValidateRunning = false;
  }
  if (run !== host.validateRun) return;
  host.isCheckedOnce = true;
  host.auto = auto;
  host.requestUpdate();
}
