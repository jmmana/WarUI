import type { CodeViewHost } from './code-view-host.js';
import { getEngine, loadEngine } from './code-view-engine.js';
import { applyValidationSchedule } from './code-view-validation.js';

/** Starts the engine download; a failed one leaves the plain text and lets the host validator run. */
export function applyEngineLoad(host: CodeViewHost): void {
  if (getEngine(host)) return;
  host.engineRun = loadEngine(host).then((engine) => {
    host.isEngineFailed = !engine;
    if (engine) return;
    applyValidationSchedule(host);
    host.requestUpdate();
  });
}

/** True when lines change with the engine (format, comparison, folds), so painting before it would jump. */
function isEngineNeededFirst(host: CodeViewHost): boolean {
  return (
    host.formatted ||
    host.formatDiff ||
    !!host.folding ||
    typeof host.compareTo === 'string' ||
    host.copySource === 'formatted'
  );
}

/** Keeps the lines a server formatted, so dropping its markup does not move them. */
function setServerText(host: CodeViewHost, root: ParentNode): void {
  if (!host.formatted || host.formatDiff || host.compareTo !== undefined) return;
  if (root.querySelector('.vbottom')) return;
  const lines = Array.from(root.querySelectorAll('.line .text'), (line) => line.textContent);
  if (lines.length) host.serverText = { code: host.code, text: lines.join('\n') };
}

/** Drops coloured server markup that cannot be hydrated without the engine, keeping its styles. */
function applyHydrationDrop(host: CodeViewHost): void {
  const root = host.renderRoot;
  setServerText(host, root);
  for (const node of Array.from(root.childNodes))
    if (node.nodeName !== 'STYLE') node.remove();
  // Lit's hydrate support names this flag differently in each of its builds.
  const flags = host as unknown as Record<string, boolean>;
  for (const flag of ['_$AG', '_$needsHydration'])
    if (flag in flags) flags[flag] = false;
}

/** Hydrates markup a server painted without the engine exactly as it is, then colours it. */
function handlePlainHydration(
  host: CodeViewHost,
  paint: () => void | Promise<unknown>,
): void | Promise<unknown> {
  host.isEngineIgnored = true;
  try {
    return paint();
  } finally {
    host.isEngineIgnored = false;
    if (getEngine(host)) host.requestUpdate();
  }
}

/** Runs the first update when it can match what is already on screen and will not jump. */
export function handleFirstPaint(
  host: CodeViewHost,
  paint: () => void | Promise<unknown>,
): void | Promise<unknown> {
  const server = host.renderRoot.querySelector('.base');
  if (server && !server.hasAttribute('data-engine'))
    return handlePlainHydration(host, paint);
  if (getEngine(host) || !(server || isEngineNeededFirst(host))) return paint();
  return Promise.resolve(host.engineRun).then(() => {
    if (server && !getEngine(host)) applyHydrationDrop(host);
    return paint();
  });
}
