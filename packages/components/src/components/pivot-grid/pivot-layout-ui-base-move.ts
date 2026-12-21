import type { WarPivotGridArea, WarPivotGridLayoutSource, WarPivotGridLayoutResult } from './pivot-layout.js';
import { PivotLayoutTreeBase } from './pivot-layout-ui-base-tree.js';

/** Holds the drag and drop and field moving of the field list controller. */
export abstract class PivotLayoutMoveBase extends PivotLayoutTreeBase {
  // ---------------------------------------------------------- interaction

  dragStart(id: string, touch = false): void {
    this.dragging = { id, touch };
    this.host.dispatchEvent(
      new CustomEvent('war-field-drag-start', {
        detail: { field: id },
        bubbles: true,
        composed: true,
      }),
    );
  }


  cancelDrag(): void {
    this.dragging = undefined;
    clearTimeout(this.touchTimer);
    this.grab = undefined;
  }


  /** Completes a drop of the dragged field into `area` at `index`. */
  drop(
    area: WarPivotGridArea,
    index: number,
    source: WarPivotGridLayoutSource = 'drag',
  ): WarPivotGridLayoutResult {
    const d = this.dragging;
    this.dragging = undefined;
    if (!d) return { ok: false, errors: ['No drag in progress'] };
    this.message = '';
    return this.moveWithEvents(d.id, area, index, source);
  }


  protected moveWithEvents(
    id: string,
    area: WarPivotGridArea,
    index: number,
    source: WarPivotGridLayoutSource,
  ): WarPivotGridLayoutResult {
    const field =
      this.model.working.values.find((v) => v.id === id)?.field ?? id;
    const before = this.model.fieldInfo(id);
    const res = this.model.moveField(id, area, index, source);
    if (res.ok) {
      this.host.dispatchEvent(
        new CustomEvent('war-field-drop', {
          detail: { field, area, index, source },
          bubbles: true,
          composed: true,
        }),
      );
      if (before && before.area === area && before.areaIndex !== index)
        this.host.dispatchEvent(
          new CustomEvent('war-field-reorder', {
            detail: {
              field,
              oldIndex: before.areaIndex,
              newIndex: Math.min(index, this.model.areaIds(area).length - 1),
            },
            bubbles: true,
            composed: true,
          }),
        );
    } else if (!this.message) this.message = res.errors[0] ?? '';
    this.host.requestUpdate();
    return res;
  }


  moveField(
    id: string,
    area: WarPivotGridArea,
    index?: number,
    source: WarPivotGridLayoutSource = 'api',
  ): boolean {
    this.message = '';
    const res = this.moveWithEvents(
      id,
      area,
      index ?? Number.MAX_SAFE_INTEGER,
      source,
    );
    this.host.dispatchEvent(
      new CustomEvent('war-field-move-requested', {
        detail: { id, area, index, source, ok: res.ok },
        bubbles: true,
        composed: true,
      }),
    );
    return res.ok;
  }
}
