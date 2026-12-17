import type { TreeNavigationMode, KeyContext } from './tree-a11y-types.js';
import type { TreeRow } from './tree-model.js';
import { DEFAULT_BINDINGS } from './tree-a11y-labels.js';
import { TreeA11yAria } from './tree-a11y-aria.js';

/** Navigation modes, key bindings and the keydown dispatcher. */
export abstract class TreeA11yKeys extends TreeA11yAria {
  // ------------------------------------------------------------- focus mode

  mode(): TreeNavigationMode | undefined {
    return this.g.navigationMode;
  }

  focusMode(): 'row' | 'cell' {
    const m = this.g.navigationMode;
    if (m === 'cell') return 'cell';
    if (m === 'row') return 'row';
    if (m === 'hybrid') return this.hybridCell ? 'cell' : 'row';
    return this.grid.focusMode === 'cell' ? 'cell' : 'row';
  }

  setNavigationMode(mode: TreeNavigationMode): void {
    const previous = this.g.navigationMode ?? this.grid.focusMode ?? 'row';
    this.g.navigationMode = mode;
    this.hybridCell = false;
    this.fire('navigation-mode-change', { previous, next: mode });
    const id = this.grid.expansion.focusedId();
    this.grid.requestUpdate();
    if (id && this.focusInside()) {
      this.grid.expansion.focusRow(
        id,
        mode === 'cell'
          ? (this.grid.expansion.focusField ?? this.grid.treeField)
          : undefined,
      );
    }
  }

  focusInside(): boolean {
    try {
      return !!this.grid.shadowRoot?.activeElement;
    } catch {
      return false;
    }
  }

  isRtl(): boolean {
    const d = (this.grid as unknown as { layoutDirection?: string })
      .layoutDirection;
    if (d === 'rtl') return true;
    if (d === 'ltr') return false;
    const dir = this.grid.closest('[dir]')?.getAttribute('dir');
    if (dir) return dir === 'rtl';
    return (
      typeof getComputedStyle === 'function' &&
      getComputedStyle(this.grid).direction === 'rtl'
    );
  }

  protected rows(): TreeRow[] {
    return this.grid.getRows().filter((r) => r.kind === 'node');
  }

  protected fields(): string[] {
    return this.grid.fieldsInOrder();
  }

  // --------------------------------------------------------------- keyboard

  protected binding(action: string): string[] {
    const custom = this.g.keyBindings?.[action];
    if (custom !== undefined)
      return Array.isArray(custom)
        ? [...(custom as string[])]
        : [custom as string];
    return DEFAULT_BINDINGS[action] ? [DEFAULT_BINDINGS[action]] : [];
  }

  protected combo(e: KeyboardEvent): string {
    const mods = [
      e.ctrlKey && 'Ctrl',
      e.altKey && 'Alt',
      e.metaKey && 'Meta',
      e.shiftKey && e.key.length > 1 && 'Shift',
    ].filter(Boolean);
    return [...mods, e.key].join('+');
  }

  getKeyBindings(): Record<string, string[]> {
    const out: Record<string, string[]> = {};
    for (const k of Object.keys({ ...DEFAULT_BINDINGS, ...this.g.keyBindings }))
      out[k] = this.binding(k);
    const seen = new Map<string, string>();
    for (const [a, keys] of Object.entries(out))
      for (const key of keys) {
        const prior = seen.get(key);
        if (prior && prior !== a)
          this.warnOnce(
            `conflict:${key}`,
            `key binding "${key}" is used by both "${prior}" and "${a}"`,
          );
        seen.set(key, a);
      }
    return out;
  }

  /** First chance at a key press; true when it was handled here. */
  onKeydown(event: KeyboardEvent): boolean {
    const target = event.target as HTMLElement;
    if (this.helpOpen) return this.helpKey(event);
    if (this.interacting) return this.interactionKey(event, target);
    this.lastSource = 'keyboard';
    const inEditor = !!target.closest?.(
      'input,select,textarea,[contenteditable],[data-custom-editor]',
    );
    const row = target.closest?.<HTMLElement>('.row[data-key]');
    if (!row) return false;
    if (inEditor)
      return (
        !!this.g.cellInteractionMode &&
        this.maybeEnterInteraction(event, row, target)
      );
    const ctx = this.keyContext(event, target, row);
    if (!ctx) return false;
    return (
      this.keyShortcuts(ctx) ??
      this.keyVertical(ctx) ??
      this.keyHomeEnd(ctx) ??
      this.keyHorizontal(ctx)
    );
  }

  /** Builds the per-keydown context, or undefined when the row is not in the view. */
  protected keyContext(
    event: KeyboardEvent,
    target: HTMLElement,
    row: HTMLElement,
  ): KeyContext | undefined {
    const id = row.dataset['key']!;
    const cell = target.closest<HTMLElement>('.cell[data-field]');
    const rows = this.rows();
    const at = rows.findIndex((r) => r.key === id);
    if (at < 0) return undefined;
    const done = (): true => {
      event.preventDefault();
      event.stopPropagation();
      return true;
    };
    const move = (r: TreeRow | undefined, f?: string): boolean => {
      if (!r) return true;
      this.grid.expansion.focusRow(r.key, f);
      return done();
    };
    return {
      event,
      target,
      row,
      id,
      onCell: !!cell && cell === target,
      field: cell?.dataset['field'],
      rows,
      at,
      combo: this.combo(event),
      done,
      move,
    };
  }

  /** Global shortcuts: reorder, help, expand siblings, interaction mode, typeahead. */
  protected keyShortcuts(ctx: KeyContext): boolean | undefined {
    const { event, row, target, id, combo, done } = ctx;
    if (this.keyboardReorder(event, combo, id)) return done();
    if (this.binding('help').includes(combo) && this.g.helpDialog !== false) {
      this.openKeyboardHelp(target);
      return done();
    }
    const sibKeys =
      this.g.keyBindings?.['expandSiblings'] !== undefined
        ? this.binding('expandSiblings')
        : [];
    if (
      sibKeys.includes(combo) ||
      (event.key === '8' && event.shiftKey && sibKeys.includes('*'))
    ) {
      this.expandSiblings(id);
      return done();
    }
    if (
      this.g.cellInteractionMode &&
      this.maybeEnterInteraction(event, row, target)
    )
      return true;
    if (this.typeaheadKey(event, ctx.rows, ctx.at)) return done();
    return undefined;
  }

  /** Managed ArrowUp/ArrowDown navigation between rows. */
  protected keyVertical(ctx: KeyContext): boolean | undefined {
    const { event, id, field, onCell, rows, at, done, move } = ctx;
    const k = event.key;
    const managed = this.mode() !== undefined || !!this.g.wrapNavigation;
    if (!((k === 'ArrowDown' || k === 'ArrowUp') && managed)) return undefined;
    if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey)
      return false;
    const step = k === 'ArrowDown' ? 1 : -1;
    let next = rows[at + step];
    if (!next && this.g.wrapNavigation)
      next = rows[step > 0 ? 0 : rows.length - 1];
    if (!next) {
      this.fire('cell-focus', {
        rowId: id,
        colId: field ?? this.grid.treeField,
        source: 'keyboard',
        edge: true,
      });
      return done();
    }
    return move(next, onCell ? field : undefined);
  }

  /** Home/End navigation to the first or last row or cell. */
  protected keyHomeEnd(ctx: KeyContext): boolean | undefined {
    const { event, onCell, rows, at, move } = ctx;
    const k = event.key;
    const mode = this.mode();
    if (!((k === 'Home' || k === 'End') && mode !== undefined))
      return undefined;
    const fields = this.fields();
    const first = k === 'Home';
    if (
      event.ctrlKey ||
      (this.focusMode() === 'row' && !onCell && mode !== 'cell')
    ) {
      const to = rows[first ? 0 : rows.length - 1];
      const f =
        this.focusMode() === 'cell'
          ? fields[first ? 0 : fields.length - 1]
          : undefined;
      return move(to, f);
    }
    if (this.focusMode() === 'cell' || onCell)
      return move(rows[at], fields[first ? 0 : fields.length - 1]);
    return false;
  }
}
