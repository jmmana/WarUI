import { DiagramBaseFind } from './diagram-base-find.js';
import { getDiagramHost } from './diagram-host.js';

export class DiagramBaseFocus extends DiagramBaseFind {
  override focus(options?: FocusOptions): void {
    const host = getDiagramHost(this);
    if (!host.a11yEnabled) {
      super.focus(options);
      return;
    }
    host.focusItem(host.entryItem(), options);
  }

  override blur(): void {
    const active = this.shadowRoot?.activeElement;
    if (active instanceof HTMLElement) active.blur();
    else super.blur();
  }
}
