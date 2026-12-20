import { updateBreakpoints, measureTable, syncResponsiveObserver, isStacked, shownColumns, onHostScroll, selectTemplate, templateContext, safeHtml, formatHelpers, storage } from './data-view-responsive-templates.js';
import { getDataViewHost, getDataViewElement } from './data-view-host.js';
import type {
  WarDataViewRowColumn,
  WarDataViewItem,
  WarDataViewItemTemplate,
  WarDataViewTemplateContext,
  WarDataViewTemplateResult,
  WarDataViewFormatHelpers,
  WarDataViewStorageAdapter,
} from './types.js';
import { key } from './data-view-masonry-strip-index.js';
import { storageName } from './data-view-responsive-templates.js';
import { restorePersisted, savePersisted, clearPersistedLayout } from './data-view-persisted-highlight.js';
import { DataViewTemplatesUpdateBase } from './data-view-base-templates-update.js';

/** Holds the responsive columns, breakpoints, table measuring, templates and layout persistence of the data view. */
export class DataViewResponsivePersistBase extends DataViewTemplatesUpdateBase {
  /** Cascades mobile-first: each threshold at or below the width merges over smaller ones. */
  updateBreakpoints(force = false): void {
    updateBreakpoints(getDataViewHost(this), force);
  }

  measureTable(): void {
    measureTable(getDataViewHost(this));
  }

  protected syncResponsiveObserver(): void {
    syncResponsiveObserver(getDataViewHost(this));
  }

  /** True when the stack strategy applies at the measured width. */
  isStacked(): boolean {
    return isStacked(getDataViewHost(this));
  }

  /** Columns shown at the current width: hideBelow drops low-priority columns, keeping at least the highest priority one. */
  shownColumns(): WarDataViewRowColumn[] {
    return shownColumns(getDataViewHost(this));
  }

  /** Stuck-state detection: shadow only once content scrolled under the header. */
  protected onHostScroll = (): void => onHostScroll(getDataViewHost(this));

  protected warnShortContainer(): void {
    this.feature<typeof import('./features/sticky-warn.js')>(
      'stickyWarn',
    )?.warn(getDataViewElement(this));
  }

  /** Resolves templateSelector against the named templates registry. */
  protected selectTemplate(
    item: WarDataViewItem,
    index: number,
  ): { key: string; template: WarDataViewItemTemplate } | undefined {
    return selectTemplate(getDataViewHost(this), item, index);
  }

  /** Context handed to every item template as its third argument. */
  templateContext(
    item: WarDataViewItem,
    index: number,
  ): WarDataViewTemplateContext {
    return templateContext(getDataViewHost(this), item, index);
  }

  /** Opt-in raw HTML: sanitized by default, unsanitized only with allowUnsafeHtml. */
  safeHtml(markup: unknown): WarDataViewTemplateResult {
    return safeHtml(getDataViewHost(this), markup);
  }

  protected formatHelpers(): WarDataViewFormatHelpers {
    return formatHelpers(getDataViewHost(this));
  }

  protected storage(): WarDataViewStorageAdapter | undefined {
    return storage(getDataViewHost(this));
  }

  protected storageName(): string {
    return storageName(getDataViewHost(this));
  }

  /** Restores persisted fields once; corrupt, unavailable or disallowed values are ignored. Local only. */
  protected restorePersisted(): void {
    restorePersisted(getDataViewHost(this));
  }

  protected savePersisted(): void {
    savePersisted(getDataViewHost(this));
  }

  clearPersistedLayout(): void {
    clearPersistedLayout(getDataViewHost(this));
  }
}
