import type { CodeViewHost } from './code-view-host.js';
import { getEngine } from './code-view-engine.js';
import { formatCodeView } from './code-view-messages.js';
import { getRowHeight, setWindow } from './code-view-virtual.js';

/** Scrolls a shown line (1-based) into view; with a virtualized list the line is rendered first. */
export async function applyScrollToLine(
  host: CodeViewHost,
  n: number,
): Promise<boolean> {
  const count = host.rawLines.length;
  if (!count) return false;
  const line = Math.max(1, Math.min(count, Math.floor(Number(n)) || 1));
  const scroller = host.renderRoot.querySelector<HTMLElement>('.scroller');
  if (host.virtualActive) {
    const row = getRowHeight(host);
    setWindow(host, (line - 1) * row, scroller?.clientHeight ?? 0);
    if (scroller) scroller.scrollTop = (line - 1) * row;
  }
  await host.updateComplete;
  const el = host.renderRoot.querySelector<HTMLElement>(
    `.line[data-line="${line}"]`,
  );
  el?.scrollIntoView?.({ block: 'center' });
  return true;
}

/** Highlights lines `from` to `to` for a moment and scrolls to the first (CODEV-A16-F11). */
export async function applyRangeReveal(
  host: CodeViewHost,
  from: number,
  to: number = from,
): Promise<boolean> {
  const a = Math.max(1, Math.floor(Math.min(from, to)));
  const b = Math.min(host.rawLines.length, Math.floor(Math.max(from, to)));
  host.revealed = new Set();
  for (let i = a; i <= b; i++) host.revealed.add(i);
  host._rev++;
  clearTimeout(host.revealTimer);
  host.revealTimer = setTimeout(() => {
    host.revealed = new Set();
    host._rev++;
  }, 3000);
  return applyScrollToLine(host, a);
}

/** Moves to a problem (0-based) and announces it. */
export function applyDiagnosticJump(
  host: CodeViewHost,
  index: number,
): boolean {
  const list = host.merged;
  if (!list.length) return false;
  const i = ((index % list.length) + list.length) % list.length;
  const d = list[i]!;
  host.current = i;
  host._rev++;
  void host.updateComplete.then(() => {
    const line = host.renderRoot.querySelector<HTMLElement>(
      `.line[data-line="${d.line}"]`,
    );
    line?.focus({ preventScroll: true });
    line?.scrollIntoView?.({ block: 'nearest' });
  });
  host.live.announce(
    formatCodeView(host.msg.problemAt, {
      i: i + 1,
      n: list.length,
      line: d.line,
      column: d.column,
      message: d.message,
    }),
  );
  return true;
}

/** Next problem for the code view. */
export function applyNextProblem(host: CodeViewHost): boolean {
  return applyDiagnosticJump(host, host.current + 1);
}

/** Previous problem for the code view. */
export function applyPreviousProblem(host: CodeViewHost): boolean {
  return applyDiagnosticJump(
    host,
    host.current < 0 ? host.merged.length - 1 : host.current - 1,
  );
}

/** Path of the JSON value at a 1-based line and column, or `null`. */
export function getPathAt(
  host: CodeViewHost,
  line: number,
  column: number,
): string | null {
  if (!host.langDef.id.startsWith('json')) return null;
  const start = host.lineStarts[line - 1];
  const engine = getEngine(host);
  if (start === undefined || !engine) return null;
  return engine.jsonPathAt(
    host.visible,
    start + column - 1,
    host.jsonPathSyntax === 'js' ? 'js' : 'jsonpath',
  );
}

/** Track path for the code view. */
export function applyPathTracking(host: CodeViewHost, e: Event): void {
  if (!host.jsonPath) return;
  const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-s]');
  const line = Number(el?.closest<HTMLElement>('.line')?.dataset['line']);
  if (!el || !Number.isFinite(line)) return;
  host._path = getPathAt(host, line, Number(el.dataset['s']) + 1) ?? '';
}

/** Anchor text for a line, for example `L12`. The component never changes the page URL. */
export function getLineAnchor(host: CodeViewHost, line: number): string {
  return `${host.lineAnchorPrefix || 'L'}${Math.floor(line)}`;
}

/** Parses `#L12`, `L12` or `#L12-L14` into a line range, or `null`. */
export function parseLineAnchor(
  host: CodeViewHost,
  hash: string,
): readonly [number, number] | null {
  const p = (host.lineAnchorPrefix || 'L').replace(
    /[.*+?^${}()|[\]\\]/g,
    '\\$&',
  );
  const m = new RegExp(`^#?${p}(\\d+)(?:-${p}?(\\d+))?$`).exec(hash.trim());
  if (!m) return null;
  const a = Number(m[1]);
  const b = m[2] ? Number(m[2]) : a;
  if (a < 1 || a > host.rawLines.length) return null;
  return [Math.min(a, b), Math.min(Math.max(a, b), host.rawLines.length)];
}
