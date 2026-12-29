/** The types of the description panel and of what it says to screen readers. */

export interface WarPropertyDescriptionPanel {
  /** `false` draws no panel. */
  readonly visible?: boolean;
  /**
   * Shown while no property is focused, in the place of the row with the tab
   * stop; an empty text leaves the panel blank.
   */
  readonly placeholderText?: string;
  /** For a property without a description. */
  readonly emptyDescriptionText?: string;
  /** `false` hides the title of a property without a description. */
  readonly showTitleWhenEmpty?: boolean;
  /** The level of the heading of the panel; 3 unset. */
  readonly headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
  /** Lists what is wrong with the value of the focused property. */
  readonly showValidation?: boolean;
  /** Before or after the description; `above` unset. */
  readonly validationPlacement?: 'above' | 'below';
  /** `errors` leaves the warnings out. */
  readonly validationSeverity?: 'errors' | 'all';
  /** Adds a splitter between the grid and the panel. */
  readonly resizable?: boolean;
  /** Pixels, or `"30%"` of the grid; a height, or a width beside the rows. */
  readonly size?: number | string;
  readonly minSize?: number | string;
  readonly maxSize?: number | string;
  /** Adds a bar with a button that closes and opens the panel. */
  readonly collapsible?: boolean;
  /** Set, the app decides; unset, the panel keeps it. */
  readonly collapsed?: boolean;
  /** Names the focused property in the bar of a collapsed panel. */
  readonly showTitleWhenCollapsed?: boolean;
  /** Dragging well under `minSize` collapses a collapsible panel. */
  readonly snapToCollapse?: boolean;
}

export interface WarPropertyHelpKeyboard {
  /**
   * Off unset. `true` is `F1` to the panel, `Mod+Shift+H` to collapse it and
   * `Shift+F1` to the documentation; each can be changed or be `false`.
   */
  readonly helpShortcuts?:
    | boolean
    | {
        readonly focus?: string | false;
        readonly collapse?: string | false;
        readonly docs?: string | false;
      };
  /** `false` leaves the focus in the panel on Escape. */
  readonly returnFocusOnEscape?: boolean;
}

export interface WarPropertyDescriptionA11y {
  /** `false` keeps descriptions out of `aria-describedby` of the editors. */
  readonly describeEditors?: boolean;
  /** Says the description of the property that takes the focus. */
  readonly announceDescriptions?: boolean;
  /** Cuts what is said at a word boundary. */
  readonly descriptionMaxLength?: number;
}

/** The property the description panel is about. */
export interface WarPropertyFocused {
  readonly path: string;
  readonly label: string;
  readonly description?: string;
}
