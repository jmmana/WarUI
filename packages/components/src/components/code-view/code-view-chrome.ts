import type { CodeViewHost } from './code-view-host.js';
import { type TemplateResult, html, nothing } from 'lit';
import type {
  WarCodeViewAction,
  WarCodeViewTokenInfo,
} from './code-view-types.js';
import { getEngine } from './code-view-engine.js';
import { formatCodeView } from './code-view-messages.js';
import { getSchemaOverlays } from './code-view-tokens.js';
import { summarizeDiagnostics } from './code-view-constants.js';

/** Summary text for the code view. */
export function getSummaryText(host: CodeViewHost): string {
  const s = summarizeDiagnostics(host.merged);
  const m = host.msg;
  const parts: string[] = [];
  if (s.errors) parts.push(formatCodeView(m.errors, { n: s.errors }));
  if (s.warnings) parts.push(formatCodeView(m.warnings, { n: s.warnings }));
  if (s.infos) parts.push(formatCodeView(m.infos, { n: s.infos }));
  if (host.hiddenProblems)
    parts.push(formatCodeView(m.hiddenCount, { n: host.hiddenProblems }));
  return parts.join(', ');
}

/** Status view for the code view. */
export function renderStatusView(host: CodeViewHost): {
  text: string;
  glyph: string;
  severity: string;
} {
  const m = host.msg;
  const s = summarizeDiagnostics(host.merged);
  switch (host.status) {
    case 'valid':
      return {
        text: host.hiddenProblems ? getSummaryText(host) : m.statusValid,
        glyph: '✓',
        severity: '',
      };
    case 'checking':
      return { text: m.statusChecking, glyph: '…', severity: '' };
    case 'issues':
      return {
        text: getSummaryText(host),
        glyph: s.errors ? '×' : s.warnings ? '!' : 'i',
        severity: s.errors ? 'error' : s.warnings ? 'warning' : 'info',
      };
    default:
      return { text: m.statusNotChecked, glyph: '–', severity: '' };
  }
}

/** Built-in hover text for tables and columns of the host-provided schema (CODEV-A22-F03). */
export function renderSchemaCard(
  host: CodeViewHost,
  info: WarCodeViewTokenInfo,
): string | null {
  const start = (host.lineStarts[info.line - 1] ?? 0) + info.column - 1;
  const hit = getSchemaOverlays(host).find((o) => o.start === start);
  if (!hit) return null;
  const name = info.text.replace(/^["`\[]|["`\]]$/g, '').toLowerCase();
  const entry = Object.entries(host.schema ?? {}).find(
    ([t]) => t.split('.').pop()!.toLowerCase() === name,
  );
  if (hit.modifiers?.includes('unknown'))
    return `${info.text}: not in the schema provided by the host.`;
  if (entry) return `Table ${entry[0]}: ${entry[1].join(', ')}`;
  const owner = Object.entries(host.schema ?? {})
    .filter(([, cols]) => cols.some((c) => c.toLowerCase() === name))
    .map(([t]) => t);
  return owner.length ? `Column ${info.text} of ${owner.join(', ')}` : null;
}

/** Statement-level explain hook (CODEV-A22-F06): asks the host to explain one statement. */
export function getExplainStatement(host: CodeViewHost, index = 0): boolean {
  const parts =
    getEngine(host)?.splitStatements(host.visible, {
      language: host.langDef.id,
    }) ?? [];
  const part = parts[index];
  if (!part) return false;
  return host.emit(
    'code-view-explain',
    {
      index,
      text: host.visible.slice(part.start, part.end),
      count: parts.length,
    },
    { cancelable: true },
  );
}

/** Render actions for the code view. */
export function renderActions(
  host: CodeViewHost,
): TemplateResult | typeof nothing {
  const list = (host.actions ?? []).filter(
    (a) => a && typeof a.id === 'string' && typeof a.label === 'string',
  );
  const m = host.msg;
  const fire = (a: WarCodeViewAction): void => {
    host.emit('code-view-action', { id: a.id, text: host.visible });
  };
  const button = (a: WarCodeViewAction): TemplateResult =>
    html`<button
      type="button"
      part="button action-button"
      data-action=${a.id}
      ?disabled=${a.disabled}
      @click=${() => fire(a)}
    >
      ${a.label}
    </button>`;
  if (!list.length) return nothing;
  const inline = list.slice(0, 2);
  const rest = list.slice(2);
  return html`${inline.map(button)}${
    rest.length
      ? html`<details class="more-actions" part="more-actions">
          <summary part="button">${m.moreActions}</summary>
          <div role="group" aria-label=${m.moreActions}>
            ${rest.map(button)}
          </div>
        </details>`
      : nothing
  }`;
}

/** Render find for the code view. */
export function renderFind(host: CodeViewHost): unknown {
  return host.renderFeature('find');
}
