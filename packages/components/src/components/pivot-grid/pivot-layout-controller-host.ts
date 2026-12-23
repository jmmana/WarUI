import type { WarPivotGridLayoutState } from './pivot-layout.js';
import type { WarPivotGridFieldListOptions, WarPivotGridGroupingBarOptions, WarPivotGridLayoutPreset, WarPivotGridLayoutHistoryOptions, WarPivotGridLayoutPersistenceOptions, WarPivotGridA11yOptions, WarPivotGridMessages, WarPivotGridFieldFilter } from './pivot-layout-options.js';

export interface ControllerHost {
  readonly shadowRoot: ShadowRoot | null;
  requestUpdate(): void;
  readonly updateComplete: Promise<boolean>;
  fieldList: WarPivotGridFieldListOptions | undefined;
  groupingBar: WarPivotGridGroupingBarOptions | undefined;
  layoutPresets: readonly WarPivotGridLayoutPreset[] | undefined;
  layoutHistory: WarPivotGridLayoutHistoryOptions | undefined;
  layoutPersistence: WarPivotGridLayoutPersistenceOptions | undefined;
  a11y: WarPivotGridA11yOptions | undefined;
  announceMessage(message: string): void;
  a11yRowCount(): number;
  a11yText(key: string, params?: Record<string, string | number>): string;
  messages: WarPivotGridMessages | undefined;
  readonly fieldDefMap: ReadonlyMap<
    string,
    {
      name: string;
      caption?: string;
      displayFolder?: string;
      allowedAreas?: readonly string[];
      allowRemove?: boolean;
      dataType?: string;
      visible?: boolean;
    }
  >;
  readonly fieldDefs: readonly {
    name: string;
    caption?: string;
    displayFolder?: string;
    allowedAreas?: readonly string[];
    allowRemove?: boolean;
    dataType?: string;
    visible?: boolean;
  }[];
  dispatchEvent(event: Event): boolean;
  /** Applies the layout to the engine properties. */
  pushLayout(layout: WarPivotGridLayoutState): void;
  fieldMembers(field: string): { key: string; label: string; value: unknown }[];
  fieldFilters: Map<string, WarPivotGridFieldFilter>;
  refilter(): void;
  applyMemberFilter(
    field: string,
    filter: WarPivotGridFieldFilter | undefined,
  ): boolean;
  applyLabelFilter(field: string, filter: unknown): boolean;
  fetchPopupMembers(field: string, search: string): void;
  warn(message: string): void;
}
