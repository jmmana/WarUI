import { AutocompleteBaseCacheSourceScopes } from './autocomplete-base-cache-source-scopes.js';
import { acceptCompletion,dismissCompletion,getCompletion,onPaste,onScrollOrResize,reposition,setInput } from './autocomplete-completion-paste.js';
import type { AutoCompleteCompletion } from './autocomplete-completion.js';
import { getAutocompleteHost } from './autocomplete-host.js';

export class AutocompleteBaseCompletionPaste extends AutocompleteBaseCacheSourceScopes {
  /** Recomputes the list position (flip, shift, fit) from the current boxes. */
  reposition(): void { reposition(getAutocompleteHost(this)); }

  private readonly onScrollOrResize = (event: Event): void => onScrollOrResize(getAutocompleteHost(this), event);

  /** The pending completion, if any. */
  getCompletion(): AutoCompleteCompletion | undefined { return getCompletion(getAutocompleteHost(this)); }

  /** Accepts the completion into the text. */
  acceptCompletion(): boolean { return acceptCompletion(getAutocompleteHost(this)); }

  /** Drops the completion and keeps what was typed. */
  dismissCompletion(): boolean { return dismissCompletion(getAutocompleteHost(this)); }

  /** Replaces the text and recomputes the list without committing. */
  setInput(text: string): void { setInput(getAutocompleteHost(this), text); }

  private readonly onPaste = (event: ClipboardEvent): void => onPaste(getAutocompleteHost(this), event);
}
