import { html, nothing, type TemplateResult } from 'lit';
import type { ColumnContext } from './board-column.js';
import { getBoardUi } from './board-state.js';
import type { KanbanHost } from './kanban-host.js';
import type { KanbanColumn, KanbanColumnError } from './kanban-types.js';

/** A column error with every field filled in. */
export function getNormalizedError(error: KanbanColumnError): {
  phase: string;
  status: number | undefined;
  retryable: boolean;
  cause: unknown;
} {
  const { status } = error;
  const isTransient =
    status === undefined || status >= 500 || status === 408 || status === 429;
  return {
    phase: error.phase ?? 'load',
    status,
    retryable: error.retryable ?? isTransient,
    cause: error.cause ?? error,
  };
}

/** Returns the text of the cause of an error, for the details. */
function formatCause(error: KanbanColumnError): string {
  const { phase, status, cause } = getNormalizedError(error);
  const reason =
    cause instanceof Error
      ? cause.message
      : cause === error
        ? ''
        : String(cause);
  return [phase, status, reason].filter(Boolean).join(' · ');
}

/** Renders the error of one column at its foot, with Retry and optional details. */
export function renderColumnError(
  { host, text }: ColumnContext,
  column: KanbanColumn,
): TemplateResult | typeof nothing {
  const error = host.columnErrors?.[column.id];
  const { attempts } = getBoardUi(host);
  if (!error) {
    attempts.delete(column.id);
    return nothing;
  }
  const count = attempts.get(column.id) ?? 0;
  return html`<div class="war-kanban-column-error" part="column-error">
    <div role="alert">
      <p>${error.message || text('kanbanColumnError')}</p>
      ${count ? html`<p>${text('kanbanAttempts', { count })}</p>` : nothing}
    </div>
    ${getNormalizedError(error).retryable ? html`<button type="button" class="war-kanban-button" data-action="retry" data-column-id=${column.id}>${text('kanbanRetry')}</button>` : nothing}
    ${
      host.showErrorDetails
        ? html`<details>
            <summary>${text('kanbanErrorDetails')}</summary>
            <code>${formatCause(error)}</code>
          </details>`
        : nothing
    }
  </div>`;
}

/** Tells the app to repeat the request of a column, or of the whole board. */
export function handleRetry(host: KanbanHost, columnId?: string): void {
  if (!columnId) {
    host.emit('retry', {});
    return;
  }
  const { attempts } = getBoardUi(host);
  const attempt = (attempts.get(columnId) ?? 0) + 1;
  attempts.set(columnId, attempt);
  const query = host.columnErrors?.[columnId]?.query;
  host.emit('retry', { columnId, query, attempt });
  host.requestUpdate();
}

/** Reports each new column error once and, when focus was in its column, moves it to Retry. */
export function handleColumnErrors(
  host: KanbanHost,
  reported: WeakSet<KanbanColumnError>,
): void {
  for (const [columnId, error] of Object.entries(host.columnErrors ?? {})) {
    if (reported.has(error)) continue;
    reported.add(error);
    host.emit('error', { columnId, ...getNormalizedError(error) });
    const root = host.renderRoot as ShadowRoot;
    const column =
      root.activeElement?.closest<HTMLElement>('.war-kanban-column');
    if (column?.dataset['columnId'] !== columnId) continue;
    column.querySelector<HTMLElement>('[data-action="retry"]')?.focus();
  }
}
