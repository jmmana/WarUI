import type { MultiSelectHost } from './multi-select-host.js';
import { html } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';
import { renderOption } from './multi-select-render-options.js';

/** Executes renderVirtual for WarMultiSelect. */
export function renderVirtual(host: MultiSelectHost) {
  const axis = host.axis();
  const { visible } = axis.visibleRange(host.listScroll, host.listHeight);
  const height = Math.max(
    1,
    Math.floor(host.estimatedOptionHeight ?? host.itemHeight) || 32,
  );
  return html`<div
    part="spacer"
    role="presentation"
    style=${styleMap({
      position: 'relative',
      blockSize: `${axis.totalSize}px`,
    })}
  >
    <div
      part="window"
      role="presentation"
      style=${styleMap({
        position: 'absolute',
        insetInline: '0',
        insetBlockStart: `${axis.offset(visible.start)}px`,
      })}
    >
      ${host.results.slice(visible.start, visible.end).map((option, i) =>
        renderOption(host, option, {
          index: visible.start + i,
          total: host.results.length,
          height,
        }),
      )}
    </div>
  </div>`;
}

export * from './multi-select-render-group-rows.js';
export { getFlatGroupRows as groupFlat } from './multi-select-render-group-rows.js';
