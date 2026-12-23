import { type CodeViewHost } from './code-view-host.js';
import { renderStatusView } from './code-view-chrome.js';
import { hasBuiltinChecks, isCheckableLanguage } from './code-view-validation.js';
import { formatCodeView } from './code-view-messages.js';
import { getDiffGaps } from './code-view-diff.js';
import { getHiddenByFold } from './code-view-fold.js';

/** Resolves the derived state the code view markup is built from. */
export function resolveViewState(host: CodeViewHost) {
  const m = host.msg;
  const langLabel = host.languageLabel || host.langDef.label;
  const status = renderStatusView(host);
  // Without the engine the header still says that nothing was checked.
  const checks =
    hasBuiltinChecks(host) ||
    (host.isEngineFailed && !host.noBuiltinChecks && isCheckableLanguage(host)) ||
    !!host.validator ||
    host.merged.length > 0;
  const region =
    host.label || formatCodeView(m.region, { language: langLabel });
  const lines = host.rawLines;
  const total = lines.length;
  const loc = host.locale || host.ownerDocument.documentElement.lang || 'en';
  const blank = !host.streaming && host.visible.trim() === '';
  const collapsed = host.collapsible && host._collapsed;
  const virtual = host.virtualActive;
  const from = virtual ? Math.min(host._vStart, total) : 0;
  const to = virtual
    ? Math.min(host._vEnd, total)
    : collapsed
      ? host.collapseAfter
      : total;
  const indexes = Array.from(
    { length: Math.max(0, to - from) },
    (_, k) => from + k,
  );
  const gaps = virtual ? [] : getDiffGaps(host);
  const hiddenFold = virtual ? new Set<number>() : getHiddenByFold(host);
  const items: Array<
    { line: number } | { gap: { start: number; end: number } }
  > = [];
  for (const i of indexes) {
    if (hiddenFold.has(i + 1)) continue;
    const g = gaps.find((x) => i >= x.start && i < x.end);
    if (!g) items.push({ line: i });
    else if (i === g.start) items.push({ gap: g });
  }
  const summary = host.diffSummary;
  return { host, m, langLabel, status, checks, region, total, loc, blank, virtual, items, summary };
}

export type ViewScope = ReturnType<typeof resolveViewState>;
