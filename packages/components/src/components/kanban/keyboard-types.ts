import type { KanbanCard } from './kanban-types.js';

/** How the board answers the keyboard. */
export interface KanbanKeyboardOptions {
  /** Other keys per command, such as `Mod+Shift+m`; `false` removes its keys. */
  readonly keymap?: Partial<
    Record<KanbanCommandId, string | readonly string[] | false>
  >;
  /** Which modifier `Mod` is; `auto` asks the device. */
  readonly platform?: 'auto' | 'mac' | 'other';
  /** Lets `keymap` take a key another command has; else that one keeps it. */
  readonly keymapOverride?: boolean;
  /** False leaves focus alone when a menu, a dialog or your overlay closes. */
  readonly restoreFocusOnClose?: boolean;
  /** False leaves cards where they are on Space: no keyboard move. */
  readonly keyboardMove?: boolean;
  /** `live` applies each step of a keyboard move; `on-drop` waits for the drop. */
  readonly commitMode?: 'on-drop' | 'live';
  /** How the place of a keyboard move looks, or your own content for it; `line`. */
  readonly movePlaceholder?:
    'line' | 'outline' | 'ghost-card' | ((card: KanbanCard) => Node);
  /** A column that refuses the cards is stopped on, or passed with `skip`. */
  readonly blockedTargetBehavior?: 'skip' | 'stop-and-announce';
  /** False leaves the board where it is while a keyboard move goes on. */
  readonly autoScrollOnMove?: boolean;
  /** False leaves the target column of a keyboard move without a highlight. */
  readonly targetColumnHighlight?: boolean;
  /** Your own card commands: each pointer action of yours with its keys. */
  readonly commands?: readonly KanbanCustomCommand[];
  /** The menu that moves a card; `button` also gives it Shift+F10. */
  readonly moveMenu?: KanbanMoveMenuOptions;
  /** Lets typing on a card jump to the next match; off unless set. */
  readonly typeahead?: boolean | KanbanTypeaheadOptions;
  /** False leaves arrows and Tab to the browser: every card is a tab stop. */
  readonly navigation?: boolean;
  /** Up on the first card goes to the last, and the other way round. */
  readonly verticalWrap?: boolean;
  /** Which card Left and Right focus in the next column; `same-index`. */
  readonly horizontalTargetStrategy?:
    'same-index' | 'nearest-visual' | 'remembered';
  /** False stops on an empty column instead of passing it. */
  readonly skipEmptyColumns?: boolean;
  /** Cards Page Up and Page Down move by; `auto` counts the visible ones. */
  readonly pageSize?: number | 'auto';
  /** The key that enters a card, giving its controls their own tab stops. */
  readonly interiorFocusKey?: 'F2' | 'Enter';
  /** Where focus goes when the focused card disappears; `same-index`. */
  readonly focusRestoreStrategy?:
    'same-index' | 'next' | 'previous' | 'column-header';
  /** Lets ArrowUp from the first card reach the column, and arrows move along columns. */
  readonly headerFocusable?: boolean;
  /** `grid` draws each column as a grid of rows, with `aria-selected` on them; `list`. */
  readonly semantics?: 'list' | 'grid';
  /** Changes that can be undone; 100. */
  readonly historyLimit?: number;
}

/** A command of yours on the focused card. */
export interface KanbanCustomCommand {
  readonly id: string;
  readonly label: string;
  /** Keys such as `a` or `Mod+Delete`; built-in keys keep their command. */
  readonly keys: string | readonly string[];
  /** The pointer event it stands for, such as `dblclick`. */
  readonly pointer?: string;
  readonly run: (cardId: string) => void;
}

/** What the move menu of a card offers. */
export interface KanbanMoveMenuOptions {
  /** Draws a button on each movable card that opens the menu. */
  readonly button?: boolean;
  /** Where a card lands in the column chosen; `bottom`. */
  readonly insertPosition?: 'top' | 'bottom';
  /** Lists the column of the card, disabled; true. */
  readonly includeCurrent?: boolean;
  /** Changes the items of the menu of a card. */
  readonly items?: (
    card: KanbanCard,
    items: readonly KanbanMenuItem[],
  ) => readonly KanbanMenuItem[];
}

/** One item of the move menu. */
export interface KanbanMenuItem {
  readonly id: string;
  readonly label: string;
  readonly disabled?: boolean;
  readonly action: () => void;
}

/** How typing finds a card. */
export interface KanbanTypeaheadOptions {
  /** Milliseconds between letters of one query; 500. */
  readonly timeout?: number;
  /** True when a card matches the lower-case query; titles that start with it. */
  readonly matcher?: (card: KanbanCard, query: string) => boolean;
}

/** The commands of the board, for `keymap` and `executeCommand`. */
export type KanbanCommandId =
  | `card.${'open' | 'edit' | 'delete' | 'enter' | 'lift'}`
  | `card.${'select' | 'selectRange' | 'selectColumn' | 'moveMenu'}`
  | `card.${'moveToTop' | 'moveToBottom' | 'moveUp' | 'moveDown'}`
  | 'card.move'
  | 'card.positionDialog'
  | 'focus.column'
  | `move.${'start' | 'cancel'}`
  | `selection.${'clear' | 'up' | 'down'}`
  | `focus.${'card' | 'up' | 'down' | 'left' | 'right' | 'first' | 'last'}`
  | `focus.${'pageUp' | 'pageDown' | 'boardStart' | 'boardEnd'}`
  | `focus.${'laneUp' | 'laneDown'}`
  | `history.${'undo' | 'redo'}`;

/** Where `card.move` puts a card: a column, and a place counted from 0. */
export interface KanbanCardPlacement {
  readonly columnId?: string;
  readonly index?: number;
  /** Leaves the page where it is when `focus.card` moves focus. */
  readonly preventScroll?: boolean;
}
