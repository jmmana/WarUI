import type { CSSResultGroup } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import {
  getGridGroupPanelHost,
  type GroupColumn,
  type GroupPanelApi,
} from './grid-group-panel-host.js';
import { gridGroupPanelStyles } from './grid-group-panel-styles.js';
import { renderGroupPanel } from './grid-group-panel-template.js';

const columnDragType = 'application/x-war-grid-group-column';

/** Draws grouping controls above a grid and binds them to the headless grouping API. */
export class WarGridGroupPanel extends WarElement {
  static override properties = {
    grid: { attribute: false },
  };

  static override styles: CSSResultGroup = [
    WarElement.styles,
    gridGroupPanelStyles,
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
    return renderGroupPanel(getGridGroupPanelHost(this));
  }
}

defineWarElement('grid-group-panel', WarGridGroupPanel);

declare global {
  interface HTMLElementTagNameMap {
    'war-grid-group-panel': WarGridGroupPanel;
  }
}
