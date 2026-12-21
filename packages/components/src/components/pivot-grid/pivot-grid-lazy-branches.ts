import { html, nothing } from 'lit';
import type { TemplateResult } from 'lit';
import { getMemberPathKey } from './pivot-engine.js';
import type { WarPivotGridResult } from './pivot-engine.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import type { Col, RowItem } from './pivot-grid-row-columns.js';
import type { WarPivotGridBranch, WarPivotGridLoadChildren } from './pivot-grid-state-types.js';

/** Executes getBranch for WarPivotGrid. */
export function getBranch(host: PivotGridHost, path: readonly string[],): readonly WarPivotGridBranch[] | undefined {
  return host.lazyCache.get(getMemberPathKey(path));
}

/** Executes expandBranch for WarPivotGrid. */
export async function handleExpandBranch(host: PivotGridHost, path: readonly string[]): Promise<void> {
  const key = getMemberPathKey(path);
  host.lazyOpen.add(key);
  host.requestUpdate();
  if (host.lazyCache.has(key) || !host.loadChildren) return;
  host.loadQueue.max = host.maxConcurrentLoads;
  host.lazyState.set(key, 'loading');
  host.requestUpdate();
  const priority =
    host.loadPriority === 'viewportFirst' &&
    host.drawnRows.some((r) => r && getMemberPathKey(r.path) === key)
      ? 10
      : 0;
  try {
    const res = await host.loadQueue.load(
      key,
      (signal) =>
        (host.loadChildren as WarPivotGridLoadChildren)({ path, signal }),
      priority,
    );
    host.lazyState.delete(key);
    if (!res || !host.lazyOpen.has(key)) {
      host.emit('branch-load-cancel', { path });
      return;
    }
    host.lazyCache.set(key, res);
    host.emit('branch-load', { path, count: res.length });
  } catch (error) {
    host.lazyState.set(key, 'error');
    host.emit('branch-load-error', {
      path,
      error: String((error as Error).message ?? error),
    });
  }
  host.requestUpdate();
}

/** Executes collapseBranch for WarPivotGrid. */
export function handleCollapseBranch(host: PivotGridHost, path: readonly string[]): void {
  host.lazyOpen.delete(getMemberPathKey(path));
  host.requestUpdate();
}

/** Executes cancelBranchLoad for WarPivotGrid. */
export function handleCancelBranchLoad(host: PivotGridHost, path: readonly string[]): boolean {
  const key = getMemberPathKey(path);
  host.lazyOpen.delete(key);
  host.lazyState.delete(key);
  const ok = host.loadQueue.cancel(key);
  host.requestUpdate();
  return ok;
}

/** Executes invalidateBranches for WarPivotGrid. */
export function handleInvalidateBranches(host: PivotGridHost): void {
  host.lazyCache.clear();
  host.requestUpdate();
}

/** Executes renderBranch for WarPivotGrid. */
export function renderBranch(host: PivotGridHost, r: RowItem, cols: readonly Col[], result: WarPivotGridResult,): TemplateResult | typeof nothing {
  if (!host.lazyBranches || r.kind !== 'leaf' || r.line.kind === 'grand')
    return nothing;
  const path = r.node.path;
  const key = getMemberPathKey(path);
  const hint = host.childCountHint?.(path);
  const open = host.lazyOpen.has(key);
  const loaded = host.lazyCache.get(key);
  const state = host.lazyState.get(key);
  const colspan = cols.length + 1;
  return html`<tr
      class="branch"
      role="row"
      data-branch=${key}
      data-state=${state ?? (open ? 'open' : 'closed')}
    >
      <th role="rowheader" scope="row" class="branch-head">
        <button
          type="button"
          class="toggle"
          data-branch-toggle
          aria-expanded=${String(open)}
          @click=${() => (open ? host.collapseBranch(path) : void host.expandBranch(path))}
        >
          ${open ? '−' : '+'}
        </button>
        <span class="hint"
          >${hint !== undefined && !loaded ? `${hint} children` : ''}</span
        >
        ${state === 'loading' ? html`<span role="status">Loading</span>` : nothing}
        ${state === 'error' ? html`<button type="button" data-retry @click=${() => void host.expandBranch(path)}>Retry</button>` : nothing}
      </th>
      <td colspan=${colspan - 1}></td>
    </tr>
    ${
      open && loaded
        ? loaded.map(
            (b) =>
              html`<tr class="branch-child" role="row" data-parent=${key}>
                <th role="rowheader" scope="row">${b.label}</th>
                ${cols.map((c, i) => html`<td role="gridcell">${i === cols.length - 1 ? host.fmt(b.values[result.values[c.vi]?.id ?? ''] ?? Object.values(b.values)[0], c.vi) : ''}</td>`)}
              </tr>`,
          )
        : nothing
    }`;
}

/** Executes pinBranch for WarPivotGrid. */
export function handlePinBranch(host: PivotGridHost, path: readonly string[]): void {
  host.pinnedBranches.add(getMemberPathKey(path));
}
