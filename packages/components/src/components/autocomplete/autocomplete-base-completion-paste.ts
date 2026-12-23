import { AutocompleteBaseCacheSourceScopes } from './autocomplete-base-cache-source-scopes.js';
import { applyAcceptCompletion,closeCompletion,getCompletion,handlePaste,handleScrollOrResize,applyReposition,setInput } from './autocomplete-completion-paste.js';
import type { AutoCompleteCompletion } from './autocomplete-completion.js';
import { getAutocompleteHost } from './autocomplete-host.js';

export class AutocompleteBaseCompletionPaste extends AutocompleteBaseCacheSourceScopes {
  /** Recomputes the list position (flip, shift, fit) from the current boxes. */
  reposition(): void { applyReposition(getAutocompleteHost(this)); }

  private readonly handleScrollOrResize = (event: Event): void => handleScrollOrResize(getAutocompleteHost(this), event);

  /** The pending completion, if any. */
  getCompletion(): AutoCompleteCompletion | undefined { return getCompletion(getAutocompleteHost(this)); }

  /** Accepts the completion into the text. */
  acceptCompletion(): boolean { return applyAcceptCompletion(getAutocompleteHost(this)); }

  /** Drops the completion and keeps what was typed. */
  dismissCompletion(): boolean { return closeCompletion(getAutocompleteHost(this)); }

  /** Replaces the text and recomputes the list without committing. */
  setInput(text: string): void { setInput(getAutocompleteHost(this), text); }

  private readonly handlePasteEvent = (event: ClipboardEvent): void => handlePaste(getAutocompleteHost(this), event);
}
