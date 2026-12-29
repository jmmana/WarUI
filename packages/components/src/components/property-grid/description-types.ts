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
