import { AutocompleteBaseOptionAria } from './autocomplete-base-option-aria.js';
import { getAutocompleteHost } from './autocomplete-host.js';
import { getPortalContext } from './autocomplete-overlay-portal.js';

export class AutocompleteBaseOverlayPortal extends AutocompleteBaseOptionAria {

  /** Where the popup lives: the document, a shadow root or a same-origin iframe. */
  getPortalContext(): { kind: 'document' | 'shadow-root' | 'iframe'; root: Node; } { return getPortalContext(getAutocompleteHost(this)); }
}
