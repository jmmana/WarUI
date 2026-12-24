/** How messages are shown (FORM-A05). */

/** When a checked message shows: at once, left, left and changed, or sent. */
export type WarFormErrorDisplayMode =
  'immediate' | 'touched' | 'dirty' | 'submitted';

export type WarFormErrorPlacement = 'below' | 'above' | 'inline-end';

/** Where the message of a field is written: an element, a selector or a finder. */
export type WarFormErrorContainer =
  string | Element | ((path: string) => Element | null | undefined);
