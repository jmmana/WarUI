import type { TreeViewRow } from './tree-view-data.js';
import type { SelectGesture } from './tree-view-selection.js';

/** What the keyboard may ask of the tree. */
export interface TreeKeyboardHost {
  rows(): readonly TreeViewRow[];
  isRtl(): boolean;
  labelOf(row: TreeViewRow): string;
  pageSize(): number;
  focusKey(key: string): void;
  toggle(row: TreeViewRow, open: boolean): void;
  retry(row: TreeViewRow): void;
  canExpandSiblings(): boolean;
  select(key: string, gesture: SelectGesture): void;
  selectAll(): void;
  /** Toggles the check of a row. */
  press(row: TreeViewRow, isAlone?: boolean): void;
  canFocus(row: TreeViewRow): boolean;
  /** The key that checks this row; undefined when it has no check box. */
  checkKey(row: TreeViewRow): 'space' | 'enter' | 'both' | undefined;
  activate(row: TreeViewRow, event: KeyboardEvent): void;
  isMultiple(): boolean;
  /** A Shift movement starts here unless a range is already under way. */
  startRange(key: string): void;
}

const TYPEAHEAD_MS = 600;

/** The keys of the WAI-ARIA tree pattern. */
export class TreeKeyboard {
  #typed = '';
  #typedAt = 0;

  constructor(private readonly host: TreeKeyboardHost) {}

  /** Handles a key pressed on the row at `key`. */
  handle(event: KeyboardEvent, key: string): void {
    if (event.defaultPrevented || event.isComposing || event.altKey) return;
    const rows = this.host
      .rows()
      .filter((row) => row.key === key || this.host.canFocus(row));
    const index = rows.findIndex((row) => row.key === key);
    const row = rows[index];
    if (!row) return;
    const command = event.ctrlKey || event.metaKey;
    // A space typed in the middle of a search belongs to the search.
    const isTyping =
      event.key === ' ' &&
      !!this.#typed &&
      Date.now() - this.#typedAt <= TYPEAHEAD_MS;
    if (isTyping || this.#handleCheck(event, row)) {
      if (isTyping) this.#handleTypeahead(event, rows, index);
      return event.preventDefault();
    }
    if (
      this.#handleMovement(event, rows, index) ||
      (!command && this.#handleAction(event, rows, row)) ||
      (command && this.#handleSelectAll(event)) ||
      (!command && this.#handleTypeahead(event, rows, index))
    )
      event.preventDefault();
  }

  /** The check key; Ctrl or Cmd leaves the descendants as they are. */
  #handleCheck(event: KeyboardEvent, row: TreeViewRow): boolean {
    const wanted = this.host.checkKey(row);
    if (!wanted || (event.shiftKey && this.host.isMultiple())) return false;
    const name = event.key === ' ' ? 'space' : event.key.toLowerCase();
    if (name !== wanted && !(wanted === 'both' && /^(space|enter)$/.test(name)))
      return false;
    // A held key must not flicker the box.
    if (!event.repeat) this.host.press(row, event.ctrlKey || event.metaKey);
    return true;
  }

  /** Up, Down, Home, End and the page keys, with Shift extending the selection. */
  #handleMovement(
    event: KeyboardEvent,
    rows: readonly TreeViewRow[],
    index: number,
  ): boolean {
    const page = this.host.pageSize();
    const targets: Record<string, number> = {
      ArrowUp: index - 1,
      ArrowDown: index + 1,
      Home: 0,
      End: rows.length - 1,
      PageUp: index - page,
      PageDown: index + page,
    };
    const wanted = targets[event.key];
    if (wanted === undefined) return false;
    const to = rows[Math.max(0, Math.min(rows.length - 1, wanted))]!;
    const extend = event.shiftKey && this.host.isMultiple();
    if (extend) this.host.startRange(rows[index]!.key);
    this.host.focusKey(to.key);
    if (extend) this.host.select(to.key, { range: true });
    return true;
  }

  /** Left and Right, Enter, Space and `*`. */
  #handleAction(
    event: KeyboardEvent,
    rows: readonly TreeViewRow[],
    row: TreeViewRow,
  ): boolean {
    const forward = this.host.isRtl() ? 'ArrowLeft' : 'ArrowRight';
    const back = this.host.isRtl() ? 'ArrowRight' : 'ArrowLeft';
    if (event.key === forward) this.#open(rows, row);
    else if (event.key === back) this.#close(rows, row);
    else if (event.key === 'Enter') this.host.activate(row, event);
    else if (event.key === ' ') {
      if (event.shiftKey && this.host.isMultiple())
        this.host.select(row.key, { range: true });
      else this.host.select(row.key, { toggle: true });
    } else if (event.key === '*' && this.host.canExpandSiblings()) {
      for (const other of rows)
        if (other.node.parent === row.node.parent && other.expandable)
          if (!other.expanded) this.host.toggle(other, true);
    } else return false;
    return true;
  }

  /** Opens a closed node, retries a failed one, or steps into an open one. */
  #open(rows: readonly TreeViewRow[], row: TreeViewRow): void {
    if (!row.expandable) return;
    if (row.node.loadState === 'error') this.host.retry(row);
    else if (!row.expanded) this.host.toggle(row, true);
    else {
      const child = rows[rows.indexOf(row) + 1];
      if (child && child.level > row.level) this.host.focusKey(child.key);
    }
  }

  /** Closes an open node, or steps out to the parent. */
  #close(rows: readonly TreeViewRow[], row: TreeViewRow): void {
    if (row.expanded) this.host.toggle(row, false);
    else {
      const parent = rows.find((entry) => entry.node === row.node.parent);
      if (parent) this.host.focusKey(parent.key);
    }
  }

  #handleSelectAll(event: KeyboardEvent): boolean {
    if (event.key.toLowerCase() !== 'a' || !this.host.isMultiple())
      return false;
    this.host.selectAll();
    return true;
  }

  /** Moves to the next node whose label starts with what was typed. */
  #handleTypeahead(
    event: KeyboardEvent,
    rows: readonly TreeViewRow[],
    index: number,
  ): boolean {
    if (event.key.length !== 1) return false;
    if (event.key === ' ' && !this.#typed) return false;
    const now = Date.now();
    this.#typed =
      now - this.#typedAt > TYPEAHEAD_MS ? event.key : this.#typed + event.key;
    this.#typedAt = now;
    // One letter pressed again and again walks through the nodes that start with it.
    const repeated = [...this.#typed].every((c) => c === this.#typed[0]);
    const wanted = repeated ? this.#typed[0]! : this.#typed;
    const start = repeated ? index + 1 : index;
    for (let step = 0; step < rows.length; step++) {
      const row = rows[(start + step) % rows.length]!;
      const head = this.host.labelOf(row).slice(0, wanted.length);
      if (
        head.localeCompare(wanted, undefined, { sensitivity: 'base' }) === 0
      ) {
        this.host.focusKey(row.key);
        break;
      }
    }
    return true;
  }
}
