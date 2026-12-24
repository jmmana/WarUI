import { measureTable, isStacked, getShownColumns, onHostScroll, getTemplateContext, safeHtml } from './data-view-responsive-templates.js';
import { getDataViewHost, getDataViewElement } from './data-view-host.js';
import type { WarDataViewRowColumn, WarDataViewItem, WarDataViewTemplateContext, WarDataViewTemplateResult } from './types.js';
import { handleFeatureCall } from '../../base/handle-feature-call.js';
import type * as BreakpointsModule from './features/breakpoints.js';
import type * as PersistedModule from './features/persisted-layout.js';
import { DataViewTemplatesUpdateBase } from './data-view-base-templates-update.js';

type Breakpoints = typeof BreakpointsModule;
type PersistedLayout = typeof PersistedModule;

/** Holds the responsive columns, breakpoints, table measuring, templates and layout persistence of the data view. */
export class DataViewResponsivePersistBase extends DataViewTemplatesUpdateBase {
  /** Cascades mobile-first: each threshold at or below the width merges over smaller ones. */
  updateBreakpoints(force = false): void {
    if (!this.breakpoints) return;
    handleFeatureCall<Breakpoints>(this, 'breakpoints', (feature) =>
      feature.updateBreakpoints(getDataViewHost(this), force),
    );
  }

  measureTable(): void {
    measureTable(getDataViewHost(this));
  }

  /** True when the stack strategy applies at the measured width. */
  isStacked(): boolean {
    return isStacked(getDataViewHost(this));
  }

  /** Columns shown at the current width: hideBelow drops low-priority columns, keeping at least the highest priority one. */
  shownColumns(): WarDataViewRowColumn[] {
    return getShownColumns(getDataViewHost(this));
  }

  /** Stuck-state detection: shadow only once content scrolled under the header. */
  protected onHostScroll = (): void => onHostScroll(getDataViewHost(this));

  protected warnShortContainer(): void {
    this.feature<typeof import('./features/sticky-warn.js')>(
      'stickyWarn',
    )?.warn(getDataViewElement(this));
  }

  /** Context handed to every item template as its third argument. */
  templateContext(
    item: WarDataViewItem,
    index: number,
  ): WarDataViewTemplateContext {
    return getTemplateContext(getDataViewHost(this), item, index);
  }

  /** Opt-in raw HTML: sanitized by default, unsanitized only with allowUnsafeHtml. */
  safeHtml(markup: unknown): WarDataViewTemplateResult {
    return safeHtml(getDataViewHost(this), markup);
  }

  clearPersistedLayout(): void {
    handleFeatureCall<PersistedLayout>(this, 'persistedLayout', (feature) =>
      feature.closePersistedLayout(getDataViewHost(this)),
    );
  }
}
