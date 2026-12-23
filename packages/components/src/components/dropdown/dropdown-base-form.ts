import { valueOf } from './dropdown-model.js';
import { getDropdownHost } from './dropdown-host.js';
import { DropdownBaseItems } from './dropdown-base-items.js';
import type * as Storage from './features/storage.js';

/** Form value, validity, reset and selection commit of the dropdown. */
export abstract class DropdownBaseForm extends DropdownBaseItems {
  private save(): void {
    const host = getDropdownHost(this);
    if (!host.storageKey) return;
    const storage = this.feature<typeof Storage>('storage');
    if (storage) storage.save(this);
    else
      void this.updateComplete.then(() =>
        this.feature<typeof Storage>('storage')?.save(this),
      );
  }


  /** `true` when the selection differs from the default. */
  get dirty(): boolean {
    const host = getDropdownHost(this);
    return host.multiple
      ? host.values.length > 0
      : this.value !== host.defaultValue;
  }


  /** Returns to `defaultValue`. */
  reset(): void {
    const host = getDropdownHost(this);
    this.value = host.defaultValue;
    host.values = [];
    this.save();
    this.fire('change', { value: this.value, values: host.values });
  }


  formResetCallback(): void {
    this.reset();
  }


  /** `true` when a required selection is present. */
  checkValidity(): boolean {
    const host = getDropdownHost(this);
    return (
      !host.required || (host.multiple ? host.values.length > 0 : !!this.value)
    );
  }


  private async commit(value: string, values: string[]): Promise<boolean> {
    const host = getDropdownHost(this);
    const detail = { value, values };
    if (!this.fire('before-change', detail, true)) return false;
    if (host.beforeChange) {
      const next = host.multiple ? values : [value];
      if (!(await host.beforeChange(next))) return false;
    }
    this.value = value;
    host.values = values;
    this.save();
    this.fire('change', detail);
    return true;
  }


  /** Selects or clears every enabled item in multiple mode. */
  async toggleAll(): Promise<void> {
    const host = getDropdownHost(this);
    const all = host.source
      .filter((i) => !i.disabled && i.type !== 'separator')
      .map(valueOf);
    const next = all.every((v) => host.values.includes(v)) ? [] : all;
    await this.commit(
      '',
      host.maxSelected ? next.slice(0, host.maxSelected) : next,
    );
  }
}
