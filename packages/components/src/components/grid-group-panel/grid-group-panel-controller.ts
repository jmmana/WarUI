import { en } from '@warlockcode/warui-core/i18n/messages/grid-group-panel';
import type { WarFeatureController } from '../../base/features.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { LocaleController } from '../../controllers/locale-controller.js';
import type {
  GridGroupPanelHost,
  GroupColumn,
  GroupPanelApi,
} from './grid-group-panel-host.js';
import type { WarGridGroupPanel } from './war-grid-group-panel.js';

const COLUMN_DRAG_TYPE = 'application/x-war-grid-group-column';
const TOUCH_MIN_MILLISECONDS = 350;
const TOUCH_MIN_DISTANCE = 8;

registerMessages('grid-group-panel', 'en', en);

type TouchStart = {
  id: number;
  column: GroupColumn;
  chip: boolean;
  since: number;
  x: number;
  y: number;
};

/** Binds the panel to the headless grouping API: subscription, drag, touch and keyboard moves. */
export class GridGroupPanelController
  implements GridGroupPanelHost, WarFeatureController
{
  announcement = '';
  #unsubscribe: (() => void) | undefined;
  #dragging: { id: string; chip: boolean } | undefined;
  #touch: TouchStart | undefined;
  #shouldSuppressTouchClick = false;

  readonly #language: LocaleController;

  constructor(private readonly element: WarGridGroupPanel) {
    this.#language = new LocaleController(element);
  }

  /** Reads one built-in text in the language of the panel. */
  getText(key: string, values?: Readonly<Record<string, string | number>>): string {
    return lookupMessage(key, this.#language.locale, values);
  }

  get grid(): GroupPanelApi | undefined {
    return this.element.grid;
  }

  get direction(): 'ltr' | 'rtl' {
    return (this.element as unknown as { direction: 'ltr' | 'rtl' }).direction;
  }

  hostDisconnected(): void {
    this.#unsubscribe?.();
    this.#unsubscribe = undefined;
    this.#dragging = undefined;
    this.#touch = undefined;
  }

  willUpdate(changes: Map<PropertyKey, unknown>): void {
    if (changes.has('grid')) {
      this.#unsubscribe?.();
      this.#unsubscribe = undefined;
    }
    if (!this.element.isConnected || this.#unsubscribe || !this.grid) return;
    this.#unsubscribe = this.grid.on('groupingChanged', ({ groupBy }) => {
      this.announcement = groupBy.length
        ? this.getText('gridGroupPanelGrouped', { columns: groupBy.join(', ') })
        : this.getText('gridGroupPanelCleared');
      this.element.requestUpdate();
    });
  }

  /** Appends a groupable column to the grouping. */
  #handleColumnAppend(column: GroupColumn): void {
    const ids = this.grid?.getGroupBy();
    if (!ids || ids.includes(column.id) || column.groupable === false) return;
    this.grid?.setGroupBy([...ids, column.id]);
  }

  handleColumnRemove(id: string, index: number): void {
    const ids = this.grid?.getGroupBy().filter((column) => column !== id);
    if (!ids) return;
    this.grid?.setGroupBy(ids);
    const target = ids[Math.min(index, ids.length - 1)];
    if (target) this.#focusButton('data-chip', target);
    else this.#focusButton('data-column', id);
  }

  /** Focuses the button whose attribute holds the id, once the panel rendered. */
  #focusButton(attribute: string, id: string): void {
    void this.element.updateComplete.then(() => {
      Array.from(this.element.renderRoot.querySelectorAll('button'))
        .find((button) => button.getAttribute(attribute) === id)
        ?.focus();
    });
  }

  applyColumnMove(id: string, destination: number): void {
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
    this.#focusButton('data-chip', id);
  }

  handleDragStart(event: DragEvent, column: GroupColumn, chip: boolean): void {
    if (!event.dataTransfer) return;
    this.#dragging = { id: column.id, chip };
    event.dataTransfer.setData(COLUMN_DRAG_TYPE, column.id);
    event.dataTransfer.effectAllowed =
      column.groupable === false ? 'none' : 'move';
  }

  handleTouchStart(event: PointerEvent, column: GroupColumn, chip: boolean): void {
    if (
      event.pointerType !== 'touch' ||
      !event.isPrimary ||
      column.groupable === false
    )
      return;
    this.#shouldSuppressTouchClick = false;
    this.#touch = {
      id: event.pointerId,
      column,
      chip,
      since: event.timeStamp,
      x: event.clientX,
      y: event.clientY,
    };
  }

  readonly handleTouchCancel = (): void => {
    this.#touch = undefined;
  };

  readonly handleTouchEnd = (event: PointerEvent): void => {
    const touch = this.#touch;
    if (!touch || event.pointerId !== touch.id) return;
    this.handleTouchCancel();
    if (
      event.timeStamp - touch.since < TOUCH_MIN_MILLISECONDS ||
      Math.hypot(event.clientX - touch.x, event.clientY - touch.y) <
        TOUCH_MIN_DISTANCE
    )
      return;
    const root = this.element.renderRoot;
    if (!(root instanceof ShadowRoot)) return;
    const hit = root.elementFromPoint(event.clientX, event.clientY);
    if (!hit?.closest('[role="toolbar"]')) return;
    this.#shouldSuppressTouchClick = true;
    if (!touch.chip) {
      this.#handleColumnAppend(touch.column);
      return;
    }
    const ids = this.grid?.getGroupBy() ?? [];
    const destination = hit
      .closest('li')
      ?.querySelector('[data-chip]')
      ?.getAttribute('data-chip');
    this.applyColumnMove(
      touch.column.id,
      destination ? ids.indexOf(destination) : ids.length - 1,
    );
  };

  handleColumnActivate(column: GroupColumn): void {
    if (!this.#shouldSuppressTouchClick) this.#handleColumnAppend(column);
    this.#shouldSuppressTouchClick = false;
  }

  readonly handleDragEnd = (): void => {
    this.#dragging = undefined;
  };

  readonly handleDragOver = (event: DragEvent): void => {
    if (!event.dataTransfer || !this.#dragging) return;
    event.preventDefault();
    const allowed = this.grid
      ?.getColumns()
      .some(
        (column) =>
          column.id === this.#dragging?.id && column.groupable !== false,
      );
    event.dataTransfer.dropEffect = allowed ? 'move' : 'none';
  };

  handleDrop(event: DragEvent, destination?: number): void {
    event.preventDefault();
    event.stopPropagation();
    const drag = this.#dragging;
    this.handleDragEnd();
    if (!drag || event.dataTransfer?.getData(COLUMN_DRAG_TYPE) !== drag.id)
      return;
    const column = this.grid
      ?.getColumns()
      .find((entry) => entry.id === drag.id);
    if (!column || column.groupable === false) return;
    if (drag.chip)
      this.applyColumnMove(
        drag.id,
        destination ?? (this.grid?.getGroupBy().length ?? 0) - 1,
      );
    else this.#handleColumnAppend(column);
  }
}
