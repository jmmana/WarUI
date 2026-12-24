import { getFlatGroupRows } from './autocomplete-keyboard-virtual.js';
import type { VirtualAxis } from '@warlockcode/warui-core/virtualizer/axis';
import { AutocompleteBaseValuesValidation } from './autocomplete-base-values-validation.js';
import { autoCompleteFeature } from './autocomplete-features.js';
import { getAutocompleteHost } from './autocomplete-host.js';

export class AutocompleteBaseVirtualScroll extends AutocompleteBaseValuesValidation {
  private getAxis(): VirtualAxis {
    const host = getAutocompleteHost(this);
    const height = Math.max(
      1,
      Math.floor(host.estimatedOptionHeight ?? host.itemHeight) || 32,
    );
    const overscan = Math.max(0, Math.floor(host.overscan) || 0);
    if (!host.getOptionHeight) {
      return new (autoCompleteFeature('virtual').VirtualAxis)({
        count: host.results.length,
        estimate: height,
        overscan: overscan * height,
      });
    }
    const key = `${host.results.length}:${height}:${overscan}`;
    const cached = host.axisCache;
    if (cached && cached.results === host.results && cached.key === key)
      return cached.getAxis;
    const axis = new (autoCompleteFeature('virtual').VirtualAxis)({
      count: host.results.length,
      estimate: height,
      overscan: overscan * height,
    });
    host.axisCache = { results: host.results, key, getAxis: axis };
    return axis;
  }

  protected revealActive(): void {
    const host = getAutocompleteHost(this);
    if (this.groupVirtual && host.tracker.index >= 0) {
      const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
      const target = host.tracker.active;
      if (!list || !target) return;
      const rows = getFlatGroupRows(host);
      const row = rows.indexOf(target);
      const height = Math.max(1, Math.floor(host.itemHeight) || 32);
      const axis = new (autoCompleteFeature('virtual').VirtualAxis)({
        count: rows.length,
        estimate: height,
      });
      const top = axis.scrollToIndex(
        Math.max(0, row),
        'nearest',
        list.scrollTop,
        host.listHeight,
      );
      if (top !== list.scrollTop) list.scrollTop = top;
      host.listScroll = top;
      return;
    }
    if (!this.virtualActive || host.tracker.index < 0) return;
    const list = this.renderRoot.querySelector<HTMLElement>('[part=listbox]');
    if (!list) return;
    const axis = this.getAxis();
    const target = host.results[host.tracker.index];
    if (host.getOptionHeight && target)
      axis.measure(
        host.tracker.index,
        this.optionHeightFor(target, host.tracker.index),
        list.scrollTop,
        host.listHeight,
      );
    const top = axis.scrollToIndex(
      host.tracker.index,
      'nearest',
      list.scrollTop,
      host.listHeight,
    );
    if (top !== list.scrollTop) list.scrollTop = top;
    host.listScroll = top;
  }
}
