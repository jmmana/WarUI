import { html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { WarToastSnapshot } from './toast-store.js';
import type { ToasterHost } from './toaster-host.js';

/** Groups repeated toasts exceeding groupThreshold into summary rows. */
function computeToastRows(host: ToasterHost, shown: WarToastSnapshot[]) {
  const threshold = host.groupThreshold ?? 0;
  const merged = new Map<string, WarToastSnapshot[]>();
  if (threshold > 0)
    for (const toast of shown) {
      if (toast.groupId === undefined) continue;
      const list = merged.get(toast.groupId) ?? [];
      list.push(toast);
      merged.set(toast.groupId, list);
    }
  for (const [id, list] of merged)
    if (list.length < threshold || host.expandedGroups.has(id))
      merged.delete(id);
  const summarized = new Set<string>();
  const rows = shown.flatMap((toast) => {
    const id = toast.groupId;
    if (id === undefined || !merged.has(id))
      return [{ key: toast.id, toast, group: undefined as string | undefined }];
    if (summarized.has(id)) return [];
    summarized.add(id);
    return [{ key: `group:${id}`, toast, group: id }];
  });
  return { merged, rows };
}

/** Renders polite and assertive ARIA live regions when enabled. */
function renderLiveRegions(host: ToasterHost) {
  if (!(host.liveRegions === 'eager' || (host.liveRegions === 'lazy' && host.liveUsed))) return nothing;
  return html`<div part="live" class="live" data-live="polite" role="status" aria-live="polite" aria-atomic="true"></div>
    <div part="live" class="live" data-live="assertive" role="alert" aria-live="assertive" aria-atomic="true"></div>`;
}

/** Executes render for WarToaster. */
export function render(host: ToasterHost) {
  const all = host.bound?.getSnapshot() ?? [];
  const shown = all.filter((toast) => toast.state !== 'queued');
  const waiting = all.length - shown.length;
  const newest = shown.length - 1;
  const depths = new Map(shown.map((toast, i) => [toast.id, newest - i]));
  const live = new Set(shown.map((toast) => toast.id));
  for (const key of host.rendered.keys())
    if (!live.has(key.split(':')[0]!)) host.rendered.delete(key);
  if (host.newestOnTop()) shown.reverse();
  const { merged, rows } = computeToastRows(host, shown);
  const styleLink =
    host.styleStrategy === 'link' && host.styleHref
      ? html`<link
          rel="stylesheet"
          href=${host.styleHref}
          nonce=${host.nonce || nothing}
        />`
      : nothing;
  return html`${styleLink}
    <div
      part="region"
      role="region"
      aria-label=${host.regionLabel ?? host.getAttribute('aria-label') ?? host.text('toastRegion')}
      lang=${host.localize.locale}
      dir=${host.localize.direction}
    >
      ${renderLiveRegions(host)}
      ${repeat(
        rows,
        (row) => row.key,
        (row, index) =>
          row.group === undefined
            ? host.renderToast(row.toast, depths.get(row.toast.id)!, index)
            : host.renderGroupSummary(row.group, merged.get(row.group)!),
      )}
      ${
        waiting
          ? html`<span part="queued"
              >${
                waiting > host.counterMax
                  ? `${host.counterMax}+`
                  : host.text('toastQueued', { count: waiting })
              }</span
            >`
          : nothing
      }
    </div>`;
}
