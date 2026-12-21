import { DiagramBaseLayoutEngine } from './diagram-base-layout-engine.js';
import { CHANGE_EVENTS } from './diagram-constants.js';
import { getDiagramHost } from './diagram-host.js';
import { observeSurface } from './diagram-options-layout.js';
import { applyBoundData } from './diagram-viewport-data.js';

export class DiagramBaseLifecycle extends DiagramBaseLayoutEngine {
  override connectedCallback(): void {
    const host = getDiagramHost(this);
    for (const [key, value] of host.pendingUpgrade)
      (this as unknown as Record<string, unknown>)[key] = value;
    host.pendingUpgrade = [];
    super.connectedCallback();
    // A custom element constructor must not add attributes (createElement
    // throws otherwise), so the default tab stop is set here and never
    // replaces one the application provided.
    if (!this.hasAttribute('tabindex')) {
      if (!host.a11yEnabled) this.tabIndex = 0;
      host.hostTabindexDefaulted = true;
    }
    void this.updateComplete.then(() => observeSurface(host));
  }

  override disconnectedCallback(): void {
    const host = getDiagramHost(this);
    host.resizeObserver?.disconnect();
    host.resizeObserver = undefined;
    host.pointer = undefined;
    host.draggedNode = undefined;
    if (host.animationTimer) clearTimeout(host.animationTimer);
    host.animationTimer = undefined;
    if (host.inertiaFrame !== undefined)
      this.ownerDocument.defaultView?.cancelAnimationFrame(host.inertiaFrame);
    host.inertiaFrame = undefined;
    host.activePointers.clear();
    super.disconnectedCallback();
  }

  /** Every model mutation also fires `war-change` with the original event name. */
  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    const result = super.emit(name, detail, options);
    if (CHANGE_EVENTS.has(name)) super.emit('change', { type: name, detail });
    return result;
  }

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    const host = getDiagramHost(this);
    super.willUpdate(changed);
    if (
      host.boundNodes &&
      this.hasUpdated &&
      (host.nodeFields !== host.boundWith?.[0] ||
        host.edgeFields !== host.boundWith[1])
    )
      applyBoundData(host);
  }
}
