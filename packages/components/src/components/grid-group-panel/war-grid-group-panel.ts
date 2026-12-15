import { css, html, nothing, type CSSResultGroup } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import type { GridEventMap } from '@warlockcode/warui-core/grid/events';
import type { GridGroupingOptions } from '@warlockcode/warui-core/grid/grouping';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';

const columnDragType = 'application/x-war-grid-group-column';

type GroupColumn = { readonly id: string; readonly groupable?: boolean };

interface GroupPanelApi {
  getGroupBy(): readonly string[];
  getGroupingOptions(): Readonly<GridGroupingOptions>;
  getColumns(): readonly GroupColumn[];
  on(
    event: 'groupingChanged',
    listener: (change: GridEventMap['groupingChanged']) => void,
  ): () => void;
  setGroupBy(ids: readonly string[]): void;
}

/** Draws grouping controls above a grid and binds them to the headless grouping API. */
export class WarGridGroupPanel extends WarElement {
  static override properties = {
    grid: { attribute: false },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    css`
      :host {
        display: block;
      }
      [role='toolbar'],
      .columns,
      ol {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }
      [role='toolbar'] {
        min-block-size: 2.75rem;
        border: 1px dashed currentColor;
        align-items: center;
        padding: 0.5rem;
      }
      ol {
        margin: 0;
        padding-inline-start: 1rem;
      }
      li {
        display: flex;
        align-items: center;
        gap: 0.25rem;
      }
      [draggable='true'] {
        touch-action: none;
      }
      .announcement {
        position: absolute;
        inline-size: 1px;
        block-size: 1px;
        overflow: hidden;
        clip-path: inset(50%);
      }
    `,
  ];

  declare grid: GroupPanelApi | undefined;
  private unsubscribe: (() => void) | undefined;
  private dragging: { id: string; chip: boolean } | undefined;
  private announcement = '';
  private touch:
    | {
        id: number;
        column: GroupColumn;
        chip: boolean;
        since: number;
        x: number;
        y: number;
      }
    | undefined;
  private suppressTouchClick = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.requestUpdate();
  }

  override disconnectedCallback(): void {
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.dragging = undefined;
    this.touch = undefined;
    super.disconnectedCallback();
  }

  protected override willUpdate(changes: Map<PropertyKey, unknown>): void {
    if (changes.has('grid')) {
      this.unsubscribe?.();
      this.unsubscribe = undefined;
    }
    if (!this.isConnected || this.unsubscribe || !this.grid) return;
    this.unsubscribe = this.grid.on('groupingChanged', ({ groupBy }) => {
      this.announcement = groupBy.length
        ? `Grouped by ${groupBy.join(', ')}`
        : 'Grouping cleared';
      this.requestUpdate();
    });
  }

  private appendColumn(column: GroupColumn): void {
    const ids = this.grid?.getGroupBy();
    if (!ids || ids.includes(column.id) || column.groupable === false) return;
    this.grid?.setGroupBy([...ids, column.id]);
  }

  private removeColumn(id: string, index: number): void {
    const ids = this.grid?.getGroupBy().filter((column) => column !== id);
    if (!ids) return;
    this.grid?.setGroupBy(ids);
    const target = ids[Math.min(index, ids.length - 1)];
    if (target) this.focusChip(target);
    else this.focusButton('data-column', id);
  }

  private focusChip(id: string): void {
    this.focusButton('data-chip', id);
  }

  private focusButton(attribute: string, id: string): void {
    void this.updateComplete.then(() => {
      Array.from(this.renderRoot.querySelectorAll('button'))
        .find((button) => button.getAttribute(attribute) === id)
        ?.focus();
    });
  }

  private move(id: string, destination: number): void {
    const ids = [...(this.grid?.getGroupBy() ?? [])];
    const from = ids.indexOf(id);
    if (
      from < 0 ||
      destination < 0 ||
      destination >= ids.length ||
      from === destination
    )
      return;
    ids.splice(from, 1);
    ids.splice(destination, 0, id);
    this.grid?.setGroupBy(ids);
    this.focusChip(id);
  }

  private startDrag(
    event: DragEvent,
    column: GroupColumn,
    chip: boolean,
  ): void {
    if (!event.dataTransfer) return;
    this.dragging = { id: column.id, chip };
    event.dataTransfer.setData(columnDragType, column.id);
    event.dataTransfer.effectAllowed =
      column.groupable === false ? 'none' : 'move';
  }

  private startTouch(
    event: PointerEvent,
    column: GroupColumn,
    chip: boolean,
  ): void {
    if (
      event.pointerType !== 'touch' ||
      !event.isPrimary ||
      column.groupable === false
    )
      return;
    this.suppressTouchClick = false;
    this.touch = {
      id: event.pointerId,
      column,
      chip,
      since: event.timeStamp,
      x: event.clientX,
      y: event.clientY,
    };
  }

  private readonly cancelTouch = (): void => {
    this.touch = undefined;
  };

  private readonly finishTouch = (event: PointerEvent): void => {
    const touch = this.touch;
    if (!touch || event.pointerId !== touch.id) return;
    this.cancelTouch();
    if (
      event.timeStamp - touch.since < 350 ||
      Math.hypot(event.clientX - touch.x, event.clientY - touch.y) < 8
    )
      return;
    if (!(this.renderRoot instanceof ShadowRoot)) return;
    const hit = this.renderRoot.elementFromPoint(event.clientX, event.clientY);
    if (!hit?.closest('[role="toolbar"]')) return;
    this.suppressTouchClick = true;
    if (!touch.chip) {
      this.appendColumn(touch.column);
      return;
    }
    const ids = this.grid?.getGroupBy() ?? [];
    const destination = hit
      .closest('li')
      ?.querySelector('[data-chip]')
      ?.getAttribute('data-chip');
    this.move(
      touch.column.id,
      destination ? ids.indexOf(destination) : ids.length - 1,
    );
  };

  private activateColumn(column: GroupColumn): void {
    if (!this.suppressTouchClick) this.appendColumn(column);
    this.suppressTouchClick = false;
  }

  private readonly endDrag = (): void => {
    this.dragging = undefined;
  };

  private readonly allowDrop = (event: DragEvent): void => {
    if (!event.dataTransfer || !this.dragging) return;
    event.preventDefault();
    const allowed = this.grid
      ?.getColumns()
      .some(
        (column) =>
          column.id === this.dragging?.id && column.groupable !== false,
      );
    event.dataTransfer.dropEffect = allowed ? 'move' : 'none';
  };

  private drop(event: DragEvent, destination?: number): void {
    event.preventDefault();
    event.stopPropagation();
    const drag = this.dragging;
    this.endDrag();
    if (!drag || event.dataTransfer?.getData(columnDragType) !== drag.id)
      return;
    const column = this.grid
      ?.getColumns()
      .find((entry) => entry.id === drag.id);
    if (!column || column.groupable === false) return;
    if (drag.chip)
      this.move(
        drag.id,
        destination ?? (this.grid?.getGroupBy().length ?? 0) - 1,
      );
    else this.appendColumn(column);
  }

  protected override render() {
    const grid = this.grid;
    const panel = grid?.getGroupingOptions().panel;
    if (!grid || !panel?.visible) return nothing;
    const ids = grid.getGroupBy();
    return html`
      <div
        role="toolbar"
        aria-label="Group columns"
        @dragover=${this.allowDrop}
        @drop=${(event: DragEvent) => this.drop(event)}
      >
        ${
          ids.length === 0
            ? html`<span
                >${panel.placeholderText ?? 'Drag a column here to group'}</span
              >`
            : html`<ol>
                ${repeat(
                  ids,
                  (id) => id,
                  (id, index) =>
                    html` <li
                      @dragover=${this.allowDrop}
                      @drop=${(event: DragEvent) => this.drop(event, index)}
                    >
                      <button
                        type="button"
                        data-chip=${id}
                        draggable="true"
                        aria-label=${`Grouped by ${id}, level ${index + 1}`}
                        @dragstart=${(event: DragEvent) => this.startDrag(event, { id }, true)}
                        @dragend=${this.endDrag}
                        @pointerdown=${(event: PointerEvent) => this.startTouch(event, { id }, true)}
                        @pointerup=${this.finishTouch}
                        @pointercancel=${this.cancelTouch}
                        @keydown=${(event: KeyboardEvent) => {
                          if (event.key === 'Delete') {
                            event.preventDefault();
                            this.removeColumn(id, index);
                          } else if (
                            event.ctrlKey &&
                            (event.key === 'ArrowLeft' ||
                              event.key === 'ArrowRight')
                          ) {
                            event.preventDefault();
                            const forward =
                              this.direction === 'rtl'
                                ? 'ArrowLeft'
                                : 'ArrowRight';
                            this.move(
                              id,
                              index + (event.key === forward ? 1 : -1),
                            );
                          }
                        }}
                      >
                        ${id}
                      </button>
                      <button
                        type="button"
                        aria-label=${`Remove ${id} grouping`}
                        @click=${() => this.removeColumn(id, index)}
                      >
                        ×
                      </button>
                    </li>`,
                )}
              </ol>`
        }
      </div>
      <div class="columns" role="group" aria-label="Column grouping actions">
        ${grid
          .getColumns()
          .map(
            (column) =>
              html` <button
                type="button"
                data-column=${column.id}
                draggable="true"
                aria-label=${`Group by ${column.id}`}
                aria-disabled=${String(column.groupable === false || ids.includes(column.id))}
                @click=${() => this.activateColumn(column)}
                @pointerdown=${(event: PointerEvent) => this.startTouch(event, column, false)}
                @pointerup=${this.finishTouch}
                @pointercancel=${this.cancelTouch}
                @dragstart=${(event: DragEvent) => this.startDrag(event, column, false)}
                @dragend=${this.endDrag}
              >
                ${column.id}
              </button>`,
          )}
      </div>
      <div class="announcement" aria-live="polite">${this.announcement}</div>
    `;
  }
}

defineWarElement('grid-group-panel', WarGridGroupPanel);

declare global {
  interface HTMLElementTagNameMap {
    'war-grid-group-panel': WarGridGroupPanel;
  }
}
