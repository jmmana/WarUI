import { MultiValueModel, type MultiChange } from '@warlockcode/warui-core/listbox/multi-value-model';
import { getMultiSelectHost } from './multi-select-host.js';
import { createModel, handleChange } from './multi-select-model.js';
import { MultiSelectBaseLifecycle } from './multi-select-base-lifecycle.js';

export class MultiSelectBaseModel extends MultiSelectBaseLifecycle {
  private createModel(): MultiValueModel<unknown> { return createModel(getMultiSelectHost(this)); }

  private handleChange(change: MultiChange<unknown>): void { handleChange(getMultiSelectHost(this), change); }
}
