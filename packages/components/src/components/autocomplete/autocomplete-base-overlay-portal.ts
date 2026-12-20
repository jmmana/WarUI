import { AutocompleteBaseOptionAria } from './autocomplete-base-option-aria.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { applyBindViewport,getPortalContext,hasTransformedAncestor,isOverlay,isPortalActive,syncPresentation,syncTopLayer } from './autocomplete-overlay-portal.js';

export class AutocompleteBaseOverlayPortal extends AutocompleteBaseOptionAria {
  private isOverlay(el: Element): boolean { return isOverlay(getAutocompleteHost(this), el); }

  /** Where the popup lives: the document, a shadow root or a same-origin iframe. */
  getPortalContext(): { kind: 'document' | 'shadow-root' | 'iframe'; root: Node; } { return getPortalContext(getAutocompleteHost(this)); }

  /** Whether the popup is drawn in the top layer with viewport positioning. */
  protected get portalActive(): boolean { return isPortalActive(getAutocompleteHost(this)); }

  private syncTopLayer(list: HTMLElement, on: boolean): void { syncTopLayer(getAutocompleteHost(this), list, on); }

  private hasTransformedAncestor(): boolean { return hasTransformedAncestor(getAutocompleteHost(this)); }

  /** Picks `dropdown`, `sheet` or `fullscreen` and fires `presentation-change` on a change. */
  private syncPresentation(): void { syncPresentation(getAutocompleteHost(this)); }

  private applyBindViewport(): void { applyBindViewport(getAutocompleteHost(this)); }
}
