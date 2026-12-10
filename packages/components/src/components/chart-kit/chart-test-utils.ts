import type { WarChartElement } from './chart-element.js';
import type { WarChartState } from './chart-types.js';

/** What each framework hands over to reach the element. */
export type WarChartHandle =
  | WarChartElement
  | { current: WarChartElement | null } // React ref
  | { nativeElement: WarChartElement } // Angular ElementRef
  | { value: WarChartElement | { $el: WarChartElement } | null } // Vue ref
  | { element: WarChartElement }; // Blazor ElementReference wrapper

export type WarChartAction =
  'select' | 'toggle' | 'hover' | 'focus' | 'drill' | 'clear';

export type WarChartFramework = 'html' | 'react' | 'angular' | 'vue' | 'blazor';

/** Finds the chart element behind a framework handle. */
export function resolveWarChart(handle: WarChartHandle): WarChartElement {
  const candidate =
    'current' in handle
      ? handle.current
      : 'nativeElement' in handle
        ? handle.nativeElement
        : 'element' in handle
          ? handle.element
          : 'value' in handle
            ? handle.value && '$el' in handle.value
              ? handle.value.$el
              : handle.value
            : handle;
  if (!candidate || typeof candidate.getItems !== 'function')
    throw new Error('The handle does not hold a WarUI chart');
  return candidate;
}

export interface WarChartTestUtils {
  framework: WarChartFramework;
  /** Sets the data and waits until the chart has drawn it. */
  setData(handle: WarChartHandle, data: unknown[]): Promise<void>;
  /** Does what a user would do to one item (the first when no key). */
  interact(
    handle: WarChartHandle,
    action: WarChartAction,
    key?: string,
  ): Promise<void>;
  /** Plain snapshot of the chart: items, selection, hidden items. */
  read(handle: WarChartHandle): WarChartState & {
    items: { key: string; label: string; value: number }[];
  };
}

/** Helpers that use only the public API, so tests need no internal selectors. */
export function warChartTestUtils(
  framework: WarChartFramework = 'html',
): WarChartTestUtils {
  return {
    framework,
    async setData(handle, data) {
      const chart = resolveWarChart(handle);
      chart.data = data;
      await chart.whenIdle();
    },
    async interact(handle, action, key) {
      const chart = resolveWarChart(handle);
      const target = key ?? chart.getItems()[0]?.key ?? '';
      if (action === 'select') chart.select(target);
      else if (action === 'toggle') chart.toggleItem(target);
      else if (action === 'hover') chart.showTooltip(target);
      else if (action === 'focus') chart.focusItem(target);
      else if (action === 'drill') chart.drillDown(target);
      else chart.clearSelection();
      await chart.whenIdle();
    },
    read(handle) {
      const chart = resolveWarChart(handle);
      return {
        ...chart.getState(),
        items: chart
          .getItems()
          .map(({ key, label, value }) => ({ key, label, value })),
      };
    },
  };
}
