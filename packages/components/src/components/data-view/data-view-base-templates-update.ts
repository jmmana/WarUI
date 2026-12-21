import { safeTemplate, computeColumns } from './data-view-local-mutations.js';
import { updateResponsiveColumns, resetLayoutOverride } from './data-view-responsive-templates.js';
import type { WarDataViewTemplate, WarDataViewTemplateResult } from './types.js';
import { getDataViewHost } from './data-view-host.js';
import type { PropertyValues } from 'lit';
import type { WarDataView } from './war-data-view.js';
import { DataViewMutationsStreamBase } from './data-view-base-mutations-stream.js';

/** Holds the template lookup, row content, update and layout focus handling of the data view. */
export class DataViewTemplatesUpdateBase extends DataViewMutationsStreamBase {
  /** @internal */ safeTemplate(
    template: WarDataViewTemplate,
  ): WarDataViewTemplateResult {
    return safeTemplate(getDataViewHost(this), template);
  }

  protected override update(changes: PropertyValues<WarDataView>): void {
    const hadFocus = Boolean(this.shadowRoot?.activeElement);
    super.update(changes);
    if (
      hadFocus &&
      !this.shadowRoot?.activeElement &&
      this.focusedKey !== undefined
    ) {
      const index = this.visible().findIndex(
        ([key]) => key === this.focusedKey,
      );
      this.renderRoot
        .querySelectorAll<HTMLElement>('[data-war-row][tabindex]')
        [index]?.focus();
    }
  }

  /** columns = min(maxColumns, max(1, floor((width + gap) / (minItemWidth + gap)))) */
  computeColumns(width: number, gap: number): number {
    return computeColumns(getDataViewHost(this), width, gap);
  }

  /** Recomputes gridColumns from the container (or viewport) width; 1px hysteresis, defers at zero width. */
  updateResponsiveColumns(): void {
    updateResponsiveColumns(getDataViewHost(this));
  }

  resetLayoutOverride(): void {
    resetLayoutOverride(getDataViewHost(this));
  }
}
