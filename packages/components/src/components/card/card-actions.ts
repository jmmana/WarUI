import { CardActionsRenderMenusBase } from './card-actions-base-render-menus.js';

export { parseShortcut } from './card-actions-shortcuts.js';

export type * from './card-actions-types.js';

/** Declarative action buttons of a card: states, confirmation, overflow, split menus, shortcuts and results. */
export class CardActions extends CardActionsRenderMenusBase {}

// The old names stay importable from this path (deep imports of `./components/*`).
export { actionStyles } from './card-actions-styles.js';
