import { DataListBaseReconcileMode } from './data-list-base-reconcile-mode.js';
import { getDataListHost } from './data-list-host.js';
import { render } from './data-list-render.js';

export class DataListBaseRender extends DataListBaseReconcileMode {
  protected override render() { return render(getDataListHost(this)); }
}
