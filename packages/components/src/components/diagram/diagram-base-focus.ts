import { DiagramBaseFind } from './diagram-base-find.js';
import { getDiagramHost } from './diagram-host.js';
import { entryItem, focusItem } from './diagram-groups-toolbar.js';

export class DiagramBaseFocus extends DiagramBaseFind {
  override focus(options?: FocusOptions): void {
    const host = getDiagramHost(this);
    if (!host.a11yEnabled) {
      super.focus(options);
      return;
    }
    focusItem(host, entryItem(host), options);
  }

  override blur(): void {
    const active = this.shadowRoot?.activeElement;
    if (active instanceof HTMLElement) active.blur();
    else super.blur();
  }
}
