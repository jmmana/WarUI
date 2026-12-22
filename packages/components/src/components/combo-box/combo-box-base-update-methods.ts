import { type PropertyValues } from 'lit';
import { ComboTree } from './combo-tree.js';
import { STRATEGY } from './combo-box-values.js';
import { ComboBoxFastFilterMethods } from './combo-box-base-fast-filter-methods.js';

const ACCESSORS = [
  'textAccessor',
  'valueAccessor',
  'disabledAccessor',
  'descriptionAccessor',
  'compareWith',
];

/** Whether a property that changes how options are read has changed. */
function hasAccessorChange(changed: Map<string, unknown>): boolean {
  return ACCESSORS.some((key) => changed.has(key));
}

/** Derived state computed before each render. */
export abstract class ComboBoxUpdateMethods extends ComboBoxFastFilterMethods {
  protected abstract get serving(): boolean;
  protected abstract get treeMode(): boolean;
  protected abstract treeDirty: boolean;
  protected abstract syncTree(): ComboTree;
  protected abstract syncMulti(changed: PropertyValues<this>): void;
  protected abstract readMarkup(): void;
  protected abstract matchCount: number;
  protected abstract baseline: string | undefined;
  protected abstract snapshot(): string;

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('plugins')) this.installPlugins();
    if (
      !this.hasUpdated &&
      this.defaultOpen &&
      (!this.serving || this.ssrRenderPopup)
    )
      this.open = true;
    if (this.treeMode) this.syncTreeChanges(changed);
    if (!this.hasUpdated && this.value === '' && this.defaultValue !== '') {
      this.value = this.defaultValue;
      (changed as Map<string, unknown>).set('value', '');
    }
    this.match = STRATEGY[this.filterMode] ?? 'substring';
    if (this.popupOpen !== undefined && changed.has('popupOpen'))
      super.setOpen(this.popupOpen);
    if (
      changed.has('sourceOptions') ||
      changed.has('sourceParams') ||
      changed.has('prepareRequest')
    ) {
      const refetch = this.hasUpdated && changed.has('sourceParams');
      if (this.dataSource) {
        (changed as Map<string, unknown>).set('dataSource', undefined);
        if (refetch) void this.updateComplete.then(() => this.source?.focus());
      }
    }
    this.syncMulti(changed);
    if (this.testMode) Object.assign(this, { debounce: 0, animated: false });
    if (this.locale || this.messages || this.pseudo) {
      this.noResultsText = this.t('noResults');
      this.loadingText = this.t('loading');
      this.errorText = this.t('error');
    }
    if (!this.hasUpdated && !this.options.length) this.readMarkup();
    this.checkConfig();
    if (hasAccessorChange(changed as Map<string, unknown>))
      (changed as Map<string, unknown>).set('options', []);
    super.willUpdate(changed);
    if (
      (this.locale || this.messages || this.pseudo) &&
      this.open &&
      this.matchCount &&
      !this.source
    )
      this.announcement = this.t('results', { count: this.matchCount });
    this.baseline ??= this.snapshot();
    if (this.spoken) this.announcement = this.spoken;
  }

  protected syncTreeChanges(changed: PropertyValues<this>): void {
    if (this.treeDirty) {
      this.treeDirty = false;
      (changed as Map<string, unknown>).set('options', this.options);
    }
    if (changed.has('expandedKeys') && this.expandedKeys.length) {
      const tree = this.syncTree();
      for (const key of this.expandedKeys) tree.expand(key);
    }
  }
}
