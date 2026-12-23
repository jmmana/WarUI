import type { CodeViewHost } from './code-view-host.js';
import type { PropertyValues } from 'lit';
import { applySizes, applyTheme } from './code-view-appearance.js';
import { loadLazyLanguage } from './code-view-tokens.js';
import { parseLineRanges } from './code-view-constants.js';
import { getEngine, resolveDefinition } from './code-view-engine.js';
import { parseMarks, updateMarks, updateModel } from './code-view-model.js';
import { updateAnnotations } from './code-view-annotations.js';
import { updateDiagnostics } from './code-view-validation.js';

const MODEL_KEYS = [
  'worker',
  'minSeverity',
  'code',
  'language',
  'dialect',
  'formatted',
  'formatOptions',
  'maxLength',
  'highlighter',
  'streaming',
  'dedent',
  'trimBlankLines',
  'compareTo',
  'diffIgnore',
  'formatDiff',
  'maxLines',
  'overlays',
  'embeddedLanguages',
  'embeddedSql',
  'schema',
  '_child',
];

/** Drops what was computed without the engine, once it has arrived. */
function applyEngineArrival(host: CodeViewHost): boolean {
  const engine = getEngine(host);
  if (!engine || host.seenEngine === engine) return false;
  host.seenEngine = engine;
  host.lineKey = '';
  host.detectedFor = undefined;
  host.foldKey = host.brKey = host.schemaKey = host.embKey = '';
  host.lastValidated = '\u0000';
  host.autoDef = resolveDefinition(host, 'text');
  return true;
}

/** Will update for the code view. */
export function applyUpdateChanges(
  host: CodeViewHost,
  changed: PropertyValues,
): void {
  const hasArrived = applyEngineArrival(host);
  const modelChanged =
    hasArrived ||
    MODEL_KEYS.some((k) => changed.has(k)) || host.rawLines.length === 0;
  if (changed.has('language') || changed.has('dialect') || modelChanged) {
    host.langDef =
      host.language === 'auto'
        ? host.autoDef
        : resolveDefinition(host, host.language, host.dialect);
  }
  if (hasArrived || changed.has('language') || changed.has('dialect'))
    loadLazyLanguage(host);
  if (modelChanged)
    updateModel(host, changed.has('streaming') && !host.streaming);
  if (changed.has('highlightLines') || modelChanged)
    host.highlighted = parseLineRanges(
      host.highlightLines,
      host.rawLines.length,
    );
  if (changed.has('maxHeight') || changed.has('height')) applySizes(host);
  if (changed.has('theme') || changed.has('fontSize') || changed.has('tabSize'))
    applyTheme(host);
  updateDiagnostics(host);
  if (
    modelChanged ||
    changed.has('searchTerms') ||
    changed.has('highlightTerm')
  )
    updateMarks(host);
  if (modelChanged || changed.has('annotations')) updateAnnotations(host);
  if (changed.has('lineMarks') || modelChanged)
    host.parsedMarks = parseMarks(host);
}

/** Declarative source (CODEV-A01-F02): the text of a template or a text/plain script child. */
export function getChildSource(host: CodeViewHost): void {
  let text = '';
  for (const c of Array.from(host.children)) {
    if (c.localName === 'template') {
      const t = c as HTMLTemplateElement;
      text = t.content?.textContent || t.textContent || '';
      break;
    }
    if (
      c.localName === 'script' &&
      (c.getAttribute('type') ?? '').toLowerCase() === 'text/plain'
    ) {
      text = c.textContent ?? '';
      break;
    }
  }
  if (text !== host._child) host._child = text;
}
