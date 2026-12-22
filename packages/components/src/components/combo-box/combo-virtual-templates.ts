import { html } from 'lit';
import { styleMap } from 'lit/directives/style-map.js';

/** The group heading that stays at the top of a virtual list. */
export function renderStickyHeader(content: unknown) {
  return html`<div
              part="sticky-wrap"
              role="presentation"
              style=${styleMap({
                position: 'sticky',
                insetBlockStart: '0',
                blockSize: '0',
                zIndex: '1',
              })}
            >
              <div part="sticky-header" role="presentation">
                ${content}
              </div>
            </div>`;
}

/** The group heading row inside the virtual window. */
export function renderGroupLabelRow(content: unknown, index: number, height: number) {
  return html`<div
                  part="group-label"
                  role="presentation"
                  data-vrow=${index}
                  style=${styleMap({
                    blockSize: `${height}px`,
                    boxSizing: 'border-box',
                  })}
                >
                  ${content}
                </div>`;
}

/** The full-height spacer with the rendered window of rows placed in it. */
export function renderVirtualWindow(total: number, offset: number, rows: unknown) {
  return html`<div
        part="spacer"
        role="presentation"
        style=${styleMap({
          position: 'relative',
          blockSize: `${total}px`,
        })}
      >
        <div
          part="window"
          role="presentation"
          style=${styleMap({
            position: 'absolute',
            insetInline: '0',
            insetBlockStart: `${offset}px`,
          })}
        >
          ${rows}
        </div>
      </div>`;
}
