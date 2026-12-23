import { DataListBaseLayoutDensity } from './data-list-base-layout-density.js';
import { getDataListHost } from './data-list-host.js';
import { applyLayoutState } from './data-list-columns-transitions.js';
import { applyQuery } from './data-list-filters-chips.js';
import { cancel } from './data-list-server-query.js';

export class DataListBaseLifecycle extends DataListBaseLayoutDensity {
  override disconnectedCallback(): void {
    const host = getDataListHost(this);
    host.resizer?.disconnect();
    host.resizer = undefined;
    host.mutationWatch?.disconnect();
    host.mutationWatch = undefined;
    host.hostWatch?.disconnect();
    host.hostWatch = undefined;
    clearTimeout(host.transitionTimer);
    clearTimeout(host.liveTimer);
    cancel(host, 'unmount');
    super.disconnectedCallback();
  }

  override connectedCallback(): void {
    const host = getDataListHost(this);
    super.connectedCallback();
    applyLayoutState(host);
    if (!host.queryInit) {
      host.queryInit = true;
      applyQuery(host);
    }
    host.hostWidth = this.getBoundingClientRect?.().width ?? 0;
    if (typeof ResizeObserver !== 'undefined') {
      host.hostWatch = new ResizeObserver((entries) => {
        const width = Math.round(entries[0]?.contentRect.width ?? 0);
        if (width !== host.hostWidth) {
          host.hostWidth = width;
          this.requestUpdate();
        }
      });
      host.hostWatch.observe(this);
    }
    if (typeof MutationObserver !== 'undefined') {
      host.mutationWatch = new MutationObserver(() => this.requestUpdate());
      host.mutationWatch.observe(this, {
        attributes: true,
        attributeFilter: ['dir'],
      });
      host.mutationWatch.observe(this.ownerDocument.documentElement, {
        attributes: true,
        attributeFilter: ['dir'],
      });
    }
    if (
      this.hasUpdated &&
      (host.dataSource || host.dataProvider || host.sourceFromItems)
    )
      host.load();
  }
}
