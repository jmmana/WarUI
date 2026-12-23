import type { CodeViewHost } from './code-view-host.js';
import type * as codeView from '@warlockcode/warui-core/code-view';
import { getEngine, loadEngine } from './code-view-engine.js';

/** Foldable ranges for the current text and `folding` mode. */
export function toggleRanges(
  host: CodeViewHost,
): readonly codeView.FoldRange[] {
  const engine = getEngine(host);
  if (!host.folding || !engine) return [];
  const key = `${host._rev}|${host.langDef.id}|${host.folding}|${host.visible.length}`;
  if (key !== host.foldKey) {
    host.foldKey = key;
    try {
      host.foldCache = engine.computeFolds(
        host.visible,
        host.langDef.id,
        host.folding,
      );
    } catch {
      host.foldCache = [];
    }
  }
  return host.foldCache;
}

/** Hidden by fold for the code view. */
export function getHiddenByFold(host: CodeViewHost): ReadonlySet<number> {
  const hidden = new Set<number>();
  if (!host._folded.size) return hidden;
  for (const r of toggleRanges(host))
    if (host._folded.has(r.start))
      for (let n = r.start + 1; n <= r.end; n++) hidden.add(n);
  return hidden;
}

/** Folds the range that starts at a 1-based line, or a `{start, end}` range. Returns false when there is none. */
export function applyFold(
  host: CodeViewHost,
  range: number | { start: number },
): boolean {
  const start = typeof range === 'number' ? range : range.start;
  if (!toggleRanges(host).some((r) => r.start === start)) return false;
  host._folded = new Set([...host._folded, start]);
  host.emit('code-view-expand-change', {
    kind: 'fold',
    line: start,
    expanded: false,
  });
  return true;
}

/** Unfold for the code view. */
export function applyUnfold(host: CodeViewHost, start: number): boolean {
  if (!host._folded.has(start)) return false;
  const next = new Set(host._folded);
  next.delete(start);
  host._folded = next;
  host.emit('code-view-expand-change', {
    kind: 'fold',
    line: start,
    expanded: true,
  });
  return true;
}

/** Folds every range, or only those nested at most `level` deep (1 = outermost). */
export function applyFoldAll(host: CodeViewHost, level = Infinity): void {
  const ranges = toggleRanges(host);
  const out = new Set<number>();
  ranges.forEach((r) => {
    const depth = ranges.filter(
      (o) => o !== r && o.start <= r.start && o.end >= r.end,
    ).length;
    if (depth + 1 <= level) out.add(r.start);
  });
  host._folded = out;
  host.emit('code-view-expand-change', {
    kind: 'fold',
    all: true,
    expanded: false,
  });
}

/** Unfold all for the code view. */
export function applyUnfoldAll(host: CodeViewHost): void {
  host._folded = new Set();
  host.emit('code-view-expand-change', {
    kind: 'fold',
    all: true,
    expanded: true,
  });
}

/** Elide hidden for the code view. */
export function computeElidedLines(host: CodeViewHost, i: number): number {
  if (!(host.elideAt > 0) || !host.langDef.id.startsWith('json')) return 0;
  if (host._elideOpen.has(i)) return 0;
  let hidden = 0;
  const line = host.rawLines[i] ?? '';
  for (const t of host.tokenCache.lines[i] ?? [])
    if (t.category === 'string' && t.end - t.start > host.elideAt)
      hidden += t.end - t.start - host.elideAt;
  void line;
  return hidden;
}

/** Toggle elide for the code view. */
export function toggleElide(host: CodeViewHost, i: number): void {
  const next = new Set(host._elideOpen);
  const open = !next.has(i);
  if (open) next.add(i);
  else next.delete(i);
  host._elideOpen = next;
  host.emit('code-view-expand-change', {
    kind: 'string',
    line: i + 1,
    expanded: open,
  });
}

/** Opens the code at full size in a modal dialog; focus returns to the trigger on close. */
export function applyExpand(host: CodeViewHost): void {
  if (host._full) return;
  host.expandTrigger = host.shadowRoot?.activeElement as HTMLElement | null;
  host._full = true;
  host.emit('code-view-expand-change', { kind: 'view', expanded: true });
  void host.updateComplete.then(() => {
    const d = host.renderRoot.querySelector<HTMLDialogElement>('dialog.full');
    if (d && !d.open) {
      try {
        d.showModal();
      } catch {
        d.setAttribute('open', '');
      }
    }
  });
}

/** Collapse for the code view. */
export function applyCollapse(host: CodeViewHost): void {
  if (!host._full) return;
  host._full = false;
  host.emit('code-view-expand-change', { kind: 'view', expanded: false });
  const back =
    host.expandTrigger ??
    host.renderRoot.querySelector<HTMLElement>('.expand-button');
  void host.updateComplete.then(() =>
    (
      host.renderRoot.querySelector<HTMLElement>('.expand-button') ?? back
    )?.focus(),
  );
}

/** Toggle format for the code view. */
export function toggleFormat(host: CodeViewHost): void {
  if (host.streaming) return;
  host.isAutoFormatOff = false;
  host.formatted = !host.formatted;
  void loadEngine(host).then(async (loaded) => {
    await host.updateComplete;
    if (host.formatted && (!loaded || !host.formatResult.ok))
      host.live.announce(host.msg.formatFailed);
    else
      host.live.announce(
        host.formatted ? host.msg.formatted : host.msg.original,
      );
  });
}
