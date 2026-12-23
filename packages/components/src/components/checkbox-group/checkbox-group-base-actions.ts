import { getCheckboxGroupHost } from './checkbox-group-host.js';
import { CheckboxGroupBaseApi } from './checkbox-group-base-api.js';

/** Clearing, selecting all, inverting and selecting by predicate in the checkbox group. */
export abstract class CheckboxGroupBaseActions extends CheckboxGroupBaseApi {
  clearSelection(): void {
    this.clear();
  }


  clear(): void {
    const host = getCheckboxGroupHost(this);
    host.rangeAnchor = undefined;
    host.applyValue([], 'clear', true);
  }


  reset(): void {
    const host = getCheckboxGroupHost(this);
    const defaults = Array.isArray(host.defaultValue) ? host.defaultValue : [];
    const validDefaults = defaults.filter((value) =>
      host.flatten(host.mappedOptions()).some(
        (option) => Object.is(option.value, value) && !host.isDisabled(option),
      ),
    );
    host.applyValue(validDefaults, 'reset', true);
  }


  selectAll(): void {
    const host = getCheckboxGroupHost(this);
    const selectable = host.flatten(
      host.visibleOptions(host.mappedOptions()),
    ).filter((option) => !host.isDisabled(option) && !option.exclusive);
    const next = [...this.selectedValues];
    for (const option of selectable)
      if (!next.some((value) => Object.is(value, option.value)))
        next.push(option.value);
    host.applyValue(next, 'select-all');
  }


  invert(): void {
    const host = getCheckboxGroupHost(this);
    const selectable = host.flatten(
      host.visibleOptions(host.mappedOptions()),
    ).filter((option) => !host.isDisabled(option));
    const next = [...this.selectedValues];
    for (const option of selectable) {
      const index = next.findIndex((value) => Object.is(value, option.value));
      if (index < 0) next.push(option.value);
      else next.splice(index, 1);
    }
    host.applyValue(next, 'invert');
  }


  clearHiddenSelection(): void {
    const host = getCheckboxGroupHost(this);
    const visible = host.flatten(host.visibleOptions(host.mappedOptions()));
    host.applyValue(
      this.selectedValues.filter((value) =>
        visible.some((item) => Object.is(item.value, value)),
      ),
      'clear',
    );
  }


  selectWhere(predicate: (option: unknown) => boolean): void {
    const host = getCheckboxGroupHost(this);
    if (typeof predicate !== 'function') return;
    try {
      const matches = host.flatten(host.mappedOptions()).filter(
        (option) => !host.isDisabled(option) && predicate(option),
      );
      const next = [...this.selectedValues];
      for (const option of matches)
        if (!next.some((value) => Object.is(value, option.value)))
          next.push(option.value);
      host.applyValue(next, 'rule');
    } catch (error) {
      host.emit('checkbox-group-rule-error', { error });
    }
  }


  private adapt(
    adapter: (data: unknown) => readonly unknown[],
    source: readonly unknown[],
  ): readonly unknown[] {
    const host = getCheckboxGroupHost(this);
    try {
      const rows = adapter(source);
      return Array.isArray(rows) ? (rows as readonly unknown[]) : [];
    } catch (error) {
      host.emit('checkbox-group-load-error', { error });
      return [];
    }
  }
}
