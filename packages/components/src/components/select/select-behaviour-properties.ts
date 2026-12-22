import type { PropertyDeclarations } from 'lit';
import type { WarSelectPageLoader } from './select-behaviour.js';
import { SelectDisplay } from './select-display.js';


/** Keyboard, backspace, paging and serialization properties with their defaults. */
export abstract class SelectBehaviourProperties extends SelectDisplay {
  static override properties: PropertyDeclarations = {
    closedArrowBehavior: { attribute: 'closed-arrow-behavior' },
    enterBehavior: { attribute: 'enter-behavior' },
    closeOnSelect: { type: Boolean, attribute: 'close-on-select' },
    editLastOnBackspace: { type: Boolean, attribute: 'edit-last-on-backspace' },
    keepTagsOnBackspace: {
      type: Boolean,
      attribute: 'keep-tags-on-backspace',
    },
    confirmBackspace: { type: Boolean, attribute: 'confirm-backspace' },
    tagNavigation: { attribute: 'tag-navigation' },
    openOnFocus: { attribute: 'open-on-focus' },
    lockBodyScroll: { type: Boolean, attribute: 'lock-body-scroll' },
    serialization: {},
    delimiter: {},
    maxBehavior: { attribute: 'max-behavior' },
    externalErrors: { attribute: false },
    keepExternalErrors: { type: Boolean, attribute: 'keep-external-errors' },
    pageLoader: { attribute: false },
    showEndOfList: { type: Boolean, attribute: 'show-end-of-list' },
    showTotal: { type: Boolean, attribute: 'show-total' },
    loadingMore: { state: true },
    armed: { state: true },
  };


  /** What Up and Down do on the closed trigger. Alt+Down always opens. */
  declare closedArrowBehavior: 'open' | 'step' | 'none';

  /** What Enter does in a multiple select. */
  declare enterBehavior: 'toggle' | 'toggle-close' | 'close';

  declare closeOnSelect: boolean;

  /** Backspace on an empty input moves the last chip's text back into it. */
  declare editLastOnBackspace: boolean;

  declare keepTagsOnBackspace: boolean;

  /** The first Backspace marks the last chip, the second removes it. */
  declare confirmBackspace: boolean;

  /** `arrows` takes the chips out of the Tab order. */
  declare tagNavigation: 'tab' | 'arrows';

  declare openOnFocus: 'off' | 'keyboard' | 'any';

  declare lockBodyScroll: boolean;

  /** How a multiple value is submitted with a form. */
  declare serialization: 'repeated' | 'brackets' | 'delimited' | 'json';

  declare delimiter: string;

  /** `invalid` lets the user go over `max-selected` and reports it. */
  declare maxBehavior: 'block' | 'invalid';

  /** Messages from a server; cleared when the value changes. */
  declare externalErrors: readonly string[];

  declare keepExternalErrors: boolean;

  declare pageLoader: WarSelectPageLoader | undefined;

  declare showEndOfList: boolean;

  /** Says how many of the total have been loaded. */
  declare showTotal: boolean;

  declare protected loadingMore: boolean;

  declare protected armed: unknown;

  /** Sets the keyboard and pointer behaviour properties to their defaults. */
  constructor() {
    super();
    Object.assign(this, {
        closedArrowBehavior: 'open',
        enterBehavior: 'toggle',
        closeOnSelect: false,
        editLastOnBackspace: false,
        keepTagsOnBackspace: false,
        confirmBackspace: false,
        tagNavigation: 'tab',
        openOnFocus: 'off',
        lockBodyScroll: false,
        serialization: 'repeated',
        delimiter: ',',
        maxBehavior: 'block',
        externalErrors: [],
        keepExternalErrors: false,
        showEndOfList: false,
        showTotal: false,
        loadingMore: false,
        armed: undefined,
      });
  }
}
