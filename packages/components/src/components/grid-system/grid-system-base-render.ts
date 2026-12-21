import { type WarGridSystemCell } from './grid-system-types.js';
import { type TemplateResult, html, nothing } from 'lit';
import { html as staticHtml, unsafeStatic } from 'lit/static-html.js';
import { repeat } from 'lit/directives/repeat.js';
import { getGridSystemHost, type GridSystemHost } from './grid-system-host.js';
import { GridSystemBaseInteraction } from './grid-system-base-interaction.js';

/** Text export, default keys and template of the grid system.
 *
 * @csspart base
 * @csspart container
 * @csspart cell
 * @csspart overlay
 * @csspart badge
 * @csspart empty
 */
export abstract class GridSystemBaseRender extends GridSystemBaseInteraction {
  // ------------------------------------------------------------- render

  /** Stays in the core because the public API reads asText synchronously. @exception sync-public-contract */
  override asText(): string[] {
    const host = getGridSystemHost(this);
    return host.cells()
      .filter((cell) => !cell.hidden)
      .map(
        (cell, index) =>
          `${index + 1}. ${cell.getAttribute('aria-label') ?? cell.textContent?.trim() ?? ''}`,
      );
  }


  /** Stays in the core because the public API reads defaultKeys synchronously. @exception sync-public-contract */
  protected override get defaultKeys(): Record<string, string> {
    const host = getGridSystemHost(this);
    return {
      ArrowRight: this.text('gridSystemKeyMove'),
      ArrowLeft: this.text('gridSystemKeyMove'),
      ArrowDown: this.text('gridSystemKeyMove'),
      ArrowUp: this.text('gridSystemKeyMove'),
      Home: this.text('gridSystemKeyEnds'),
      End: this.text('gridSystemKeyEnds'),
      ...(host.reorderable
        ? {
            'Alt+ArrowRight': this.text('gridSystemKeyReorder'),
            'Alt+ArrowLeft': this.text('gridSystemKeyReorder'),
            'Alt+ArrowDown': this.text('gridSystemKeyReorder'),
            'Alt+ArrowUp': this.text('gridSystemKeyReorder'),
          }
        : {}),
      ...(host.resizableCells
        ? {
            'Shift+ArrowRight': this.text('gridSystemKeyResize'),
            'Shift+ArrowLeft': this.text('gridSystemKeyResize'),
            'Shift+ArrowDown': this.text('gridSystemKeyResize'),
            'Shift+ArrowUp': this.text('gridSystemKeyResize'),
          }
        : {}),
    };
  }


  /** Stays in the core because the public API reads cell synchronously. @exception sync-public-contract */
  private cell(item: WarGridSystemCell): TemplateResult {
    return html`<div
      class="cell"
      role="listitem"
      part="cell"
      data-key=${String(item.id)}
      ?data-spacer=${item.spacer}
      ?data-divider=${item.divider}
      aria-hidden=${item.spacer || item.divider ? 'true' : nothing}
    >
      ${this.isolate(item.text ?? String(item.id))}
    </div>`;
  }


  /** The badge with the breakpoint, width and column count shown by `debug`. @exception default-path */
  private renderDebugBadge(host: GridSystemHost, columns: number) {
    return host.debug
      ? html`<span class="badge" part="badge"
          >${host.current} · ${Math.round(host.width)}px · ${columns}
          cols</span
        >`
      : nothing;
  }

  /** The column guides shown by `overlay`. @exception default-path */
  private renderColumnOverlay(host: GridSystemHost, columns: number) {
    return host.overlay
      ? html`<div
          class="overlay"
          part="overlay"
          aria-hidden="true"
          style="grid-template-columns:repeat(${columns},1fr);column-gap:${host.columnGap || host.gap || 'var(--war-grid-system-gap)'}"
        >
          ${Array.from({ length: columns }, () => html`<span></span>`)}
        </div>`
      : nothing;
  }

  /** The tooltip of the hovered or focused cell. @exception default-path */
  private renderCellTooltip(host: GridSystemHost) {
    return host.tip
      ? html`<div class="badge" role="tooltip" part="tooltip">
          ${host.tipText}
        </div>`
      : nothing;
  }

  /** The print-only rule that sets `printColumns`. @exception default-path */
  private renderPrintStyle(host: GridSystemHost) {
    return host.printColumns > 0
      ? html`<style nonce=${this.nonce || nothing}>
          @media print {
            .grid {
              grid-template-columns: repeat(
                ${host.printColumns},
                1fr
              ) !important;
            }
          }
        </style>`
      : nothing;
  }

  /** Renders the grid with its cells and the empty slot. @exception default-path */
  protected override render(): TemplateResult {
    const host = getGridSystemHost(this);
    const count =
      host.cells().length || this.children.length + host.items.length;
    const status =
      this.error || this.loading || !count ? this.renderStatus(!count) : null;
    const columns = host.trackCount;
    return this.kit(
      html`${staticHtml`<style nonce=${this.nonce || nothing}>${unsafeStatic(`.grid { grid-template-columns: repeat(${Number.isFinite(host.columns) ? Math.max(1, Math.round(host.columns)) : 1}, minmax(0, 1fr)); gap: var(--war-grid-system-gap); }`)}</style>`}
        <div class="frame" part="container">
          ${this.renderDebugBadge(host, columns)}
          ${this.renderColumnOverlay(host, columns)}
          ${status ?? nothing}
          <div
            class="grid"
            role="list"
            aria-label=${this.label || this.text('gridSystemLabel')}
            aria-busy=${this.loading ? 'true' : 'false'}
          >
            <slot @slotchange=${() => host.schedule()}></slot>
            ${repeat(
              host.items,
              (item) => String(item.id),
              (item) => this.cell(item),
            )}
          </div>
          ${this.renderCellTooltip(host)}
        </div>
        ${this.renderPrintStyle(host)} ${this.renderExtras()}`,
    );
  }
}
