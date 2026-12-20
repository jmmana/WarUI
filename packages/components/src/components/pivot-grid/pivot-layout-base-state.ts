import { type WarPivotGridLayoutState, emptyLayout, type WarPivotGridLayoutSource, type LayoutHost, clone, type WarPivotGridFieldInfo, type WarPivotGridArea } from './pivot-layout-types.js';



/** Layout state, field info and area lookup. */
export class PivotLayoutStateBase {
  applied: WarPivotGridLayoutState = emptyLayout();

  pending: WarPivotGridLayoutState | undefined;

  protected undoStack: WarPivotGridLayoutState[] = [];

  protected redoStack: WarPivotGridLayoutState[] = [];

  protected batch: WarPivotGridLayoutState | undefined;

  protected batchDepth = 0;

  protected batchSource: WarPivotGridLayoutSource = 'api';

  protected batchErrors: string[] = [];


  constructor(protected readonly host: LayoutHost) {}


  /** The layout the surfaces show: staged changes when there are any. */
  get working(): WarPivotGridLayoutState {
    return this.pending ?? this.applied;
  }


  getLayout(): WarPivotGridLayoutState {
    return clone(this.working);
  }


  hasPending(): boolean {
    return !!this.pending;
  }


  fieldInfo(id: string): WarPivotGridFieldInfo | undefined {
    const w = this.working;
    for (const area of ['rows', 'columns', 'filters'] as const) {
      const i = w[area].indexOf(id);
      if (i >= 0) return { id, field: id, area, areaIndex: i };
    }
    const i = w.values.findIndex((v) => v.id === id);
    const item = w.values[i];
    return item
      ? { id, field: item.field, area: 'values', areaIndex: i }
      : undefined;
  }


  /** Every field of an area as ids, top first. */
  areaIds(area: WarPivotGridArea): string[] {
    const w = this.working;
    return area === 'values' ? w.values.map((v) => v.id) : [...w[area]];
  }


  canUndo(): boolean {
    return this.undoStack.length > 0;
  }

  canRedo(): boolean {
    return this.redoStack.length > 0;
  }
}
