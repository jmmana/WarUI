/** A named set of toolbar items. */
export interface WarMarkdownEditorToolbarGroup {
  id: string;
  label: string;
  items: readonly string[];
}

/** How the toolbar is laid out. */
export interface WarMarkdownEditorToolbarOptions {
  /** False removes the toolbar. */
  visible?: boolean;
  /** Command ids in order; `|` draws a separator. */
  items?: readonly string[];
  /** Named groups; when set, `items` is ignored. */
  groups?: readonly WarMarkdownEditorToolbarGroup[];
  /** What happens to items that do not fit; `menu` by default. */
  overflow?: 'menu' | 'wrap' | 'scroll';
  overflowLabel?: string;
  /** Accessible name of the toolbar. */
  label?: string;
  /** Whether the arrow keys go round at the ends; true by default. */
  loopNavigation?: boolean;
  /** Moves the focus from the editor to the toolbar; `Alt+F10` by default. */
  focusShortcut?: string;
}

/** `true` shows the default items, a list picks them. */
export type WarMarkdownEditorToolbar =
  | boolean
  | readonly string[]
  | WarMarkdownEditorToolbarOptions;
