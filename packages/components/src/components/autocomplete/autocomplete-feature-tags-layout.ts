import type { AutocompleteHost } from './autocomplete-host.js';

/** Measures the tags and hides those that leave no room for the input. */
export function measureTags(host: AutocompleteHost): void {
  const base = host.shadowRoot?.querySelector<HTMLElement>('[part=base]');
  if (!base || host.autoVisible !== undefined) return;
  const tags = [
    ...base.querySelectorAll<HTMLElement>(
      '[part~=tag]:not([part~=tag-overflow])',
    ),
  ];
  const total = base.clientWidth;
  if (total === 0 || tags.length === 0) return;
  host.tagWidths = tags.map((t) => t.offsetWidth + 4);
  const chip = 40;
  let used = 0;
  let fit = 0;
  for (const w of host.tagWidths) {
    const after = used + w;
    const room =
      total - host.reserveInputWidth - (fit + 1 < tags.length ? chip : 0);
    if (after > room) break;
    used = after;
    fit++;
  }
  if (fit >= tags.length) return;
  host.autoVisible = Math.max(0, fit);
  host.emit('overflow-change', { hidden: tags.length - host.autoVisible });
  host.requestUpdate();
}

/** Moves the dragged tag to the drop position. */
export function applyDropTag(host: AutocompleteHost, to: number): void {
  const from = host.dragFrom;
  host.dragFrom = -1;
  if (from < 0 || from === to) return;
  if (host.multiModel.reorder(from, to)) {
    host.emit('tag-reorder', { oldIndex: from, newIndex: to });
    host.requestUpdate();
  }
}
