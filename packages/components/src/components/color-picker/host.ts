import type { WarColorPicker } from './war-color-picker.js';

/**
 * One shared picker panel serving any number of triggers, plus a cell-editor
 * controller built on it for virtualized tables.
 */
export interface BindOptions {
  onValueChange?: (value: string) => void;
  /** Applied on every rebind so each trigger keeps its own constraints. */
  props?: Partial<WarColorPicker>;
}
export interface RebindDetail {
  previous: HTMLElement | undefined;
  next: HTMLElement;
  flushed: boolean;
}
export class WarColorPickerHost {
  static panelInstances = 0;
  activeTrigger: HTMLElement | undefined;
  onRebind: ((detail: RebindDetail) => void) | undefined;
  private element: WarColorPicker | undefined;
  private options: BindOptions = {};
  private latest: string | undefined;
  private pending = false;
  private watcher: MutationObserver | undefined;
  private readonly listener = (e: Event) => {
    const detail = (e as CustomEvent<{ value: string }>).detail;
    this.latest = detail.value;
    this.pending = true;
  };
  constructor(private readonly doc: Document = document) {}
  get panel(): WarColorPicker | undefined {
    return this.element;
  }
  private ensure(): WarColorPicker {
    if (this.element) return this.element;
    const el = this.doc.createElement('war-color-picker') as WarColorPicker;
    el.displayMode = 'popover';
    el.addEventListener('valueInput', this.listener);
    el.addEventListener('openChange', (e) => {
      if (!(e as CustomEvent<{ open: boolean }>).detail.open) this.flush();
    });
    this.doc.body.append(el);
    WarColorPickerHost.panelInstances++;
    this.element = el;
    return el;
  }
  /** Delivers a pending change of the active trigger. */
  flush(): boolean {
    if (!this.pending) return false;
    this.pending = false;
    if (this.latest !== undefined) this.options.onValueChange?.(this.latest);
    return true;
  }
  open(trigger: HTMLElement, value: string, options: BindOptions = {}): void {
    const el = this.ensure();
    const previous = this.activeTrigger;
    const flushed = this.flush();
    this.options = options;
    this.activeTrigger = trigger;
    Object.assign(el, options.props ?? {}, { anchorElement: trigger });
    (el as unknown as { setColor(v: string): void }).setColor(value);
    this.latest = value;
    this.pending = false;
    this.watch(trigger);
    el.show();
    this.onRebind?.({ previous, next: trigger, flushed });
  }
  private watch(trigger: HTMLElement): void {
    this.watcher?.disconnect();
    const parent = trigger.parentNode;
    if (!parent) return;
    this.watcher = new MutationObserver(() => {
      if (!trigger.isConnected) this.close();
    });
    this.watcher.observe(parent, { childList: true });
  }
  close(): void {
    this.flush();
    this.watcher?.disconnect();
    this.activeTrigger = undefined;
    this.element?.hide();
  }
  destroy(): void {
    this.close();
    this.element?.removeEventListener('valueInput', this.listener);
    this.element?.remove();
    if (this.element) WarColorPickerHost.panelInstances--;
    this.element = undefined;
  }
}
export type CommitOn = 'blur' | 'enter' | 'navigate';
export interface CellEditorOptions {
  host: WarColorPickerHost;
  commitOn?: CommitOn;
  cancelOnEscape?: boolean;
  /** What happens when the edited cell leaves the DOM (scrolled out). */
  onDetach?: 'commit' | 'cancel';
  onCommit?: (detail: { rowId: string | number; value: string }) => void;
  onCancel?: (detail: { rowId: string | number; value: string }) => void;
}
interface Session {
  rowId: string | number;
  original: string;
  latest: string;
  cell: HTMLElement;
}
export class WarColorPickerCellEditor {
  private session: Session | undefined;
  constructor(private readonly o: CellEditorOptions) {}
  get editingRow(): string | number | undefined {
    return this.session?.rowId;
  }
  edit(rowId: string | number, cell: HTMLElement, value: string): void {
    this.finish('commit');
    this.session = { rowId, original: value, latest: value, cell };
    this.o.host.open(cell, value, {
      onValueChange: (v) => {
        if (this.session) this.session.latest = v;
      },
    });
  }
  /** Feed keyboard events of the editor; returns true when the event ended the session. */
  key(event: KeyboardEvent): boolean {
    if (!this.session) return false;
    if (event.key === 'Escape' && this.o.cancelOnEscape !== false)
      return this.finish('cancel');
    if (event.key === 'Enter' && (this.o.commitOn ?? 'enter') !== 'blur')
      return this.finish('commit');
    if (event.key === 'Tab' && (this.o.commitOn ?? 'enter') === 'navigate')
      return this.finish('commit');
    return false;
  }
  blur(): boolean {
    return (this.o.commitOn ?? 'enter') === 'blur'
      ? this.finish('commit')
      : false;
  }
  /** Call from the grid's scroll handler; settles the edit exactly once when the cell is gone. */
  checkAttached(): boolean {
    const s = this.session;
    return s && !s.cell.isConnected
      ? this.finish(this.o.onDetach ?? 'commit')
      : false;
  }
  private finish(kind: 'commit' | 'cancel'): boolean {
    const s = this.session;
    if (!s) return false;
    this.o.host.flush();
    this.session = undefined;
    const rowId = s.rowId;
    if (kind === 'commit') this.o.onCommit?.({ rowId, value: s.latest });
    else this.o.onCancel?.({ rowId, value: s.original });
    this.o.host.close();
    return true;
  }
}
