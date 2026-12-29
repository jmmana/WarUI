import { applyDrag, validateRange, type Rejection } from './edit-math.js';
import type { EventApi, EventInput } from './events.js';
import type { EditChange, ExtraOptions, SelectionRange } from './extra-options.js';
import type { CellInfo, DragState, SelectState } from './interaction-state.js';
import { moveTimeGrid, type Cursor } from './keyboard.js';
import { dateFromIso, isDateDisabled, orderedRange } from './selection.js';
import { formatTime } from './time-grid.js';
import type { CalendarTouchHold } from './touch-hold.js';

/**
 * Pointer and keyboard interaction layer: date clicks, range selection,
 * drag and resize of events, keyboard cursors (CALE-A02-F18..F22, A03-F22,
 * A12, A17-F03..F05).
 */

export interface InteractionEventMap {
  select: { start: Date; end: Date; allDay: boolean };
  unselect: Record<string, never>;
  eventdragstart: { event: EventApi; kind: EditChange['kind'] };
  eventdragstop: { event: EventApi; cancelled: boolean };
  eventdrop: { event: EventApi; oldStart: Date; oldEnd: Date | null; copy: boolean; revert: () => void };
  eventresize: { event: EventApi; oldStart: Date; oldEnd: Date | null; side: 'start' | 'end'; revert: () => void };
  eventrejected: { event: EventApi; reason: Rejection | 'disabled-date' | 'not-allowed' | 'read-only' };
}

export type InteractionOptions = { readonly keyboardNavigation: boolean } & Pick<
  ExtraOptions,
  | 'selectable' | 'selectMirror' | 'selectMinDistance' | 'selectAllow' | 'editable' | 'eventStartEditable'
  | 'eventDurationEditable' | 'snapMinutes' | 'eventMinDuration' | 'eventMaxDuration' | 'eventConstrainToBusinessHours'
  | 'eventOverlap' | 'eventAllow' | 'copyModifier' | 'readOnly' | 'dragGhost'
  | 'validRange' | 'dateDisabled' | 'businessHours' | 'businessHoursOverrides' | 'editor'
>;

export interface InteractionHost {
  readonly root: HTMLElement | undefined;
  options(): InteractionOptions;
  rtl(): boolean;
  view(): 'month' | 'week' | 'day';
  slotMinutes(): number;
  slotHeight(): number;
  slotWindow(): { min: number; max: number };
  getEvent(id: string): EventApi | null;
  getEvents(): EventApi[];
  updateEvent(id: string, patch: Partial<EventInput>): EventApi | null;
  addEvent(input: EventInput): EventApi | null;
  /** Returns `false` when a handler cancelled the event. */
  fire<K extends keyof InteractionEventMap>(type: K, detail: InteractionEventMap[K]): boolean;
  announce(text: string): void;
  goTo(date: Date): void;
  step(delta: number): void;
  /** Opens the editor for a new event; absent when the editor is not available. */
  edit?(target: { start: Date; end?: Date; allDay?: boolean }): void;
}

const MONTH_CELL = 'td.war-calendar__day[data-date]';
const SLOT_CELL = '.war-calendar__slot[data-date][data-time]';
const ANY_CELL = `${MONTH_CELL}, ${SLOT_CELL}`;
const HIGHLIGHT = 'color-mix(in srgb, var(--war-color-primary, Highlight) 25%, transparent)';

const pad = (n: number): string => String(n).padStart(2, '0');
const isoOf = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

function infoOf(element: HTMLElement): CellInfo {
  const minutes = element.dataset.minutes;
  return { element, date: element.dataset.date as string, minutes: minutes === undefined ? null : Number(minutes) };
}

export class Interactions {
  private cleanup: (() => void)[] = [];
  private select_: SelectState | undefined;
  private drag: DragState | undefined;
  private selection: { start: Date; end: Date; allDay: boolean } | undefined;
  private cursor: Cursor | undefined;
  private kbAnchor: Cursor | undefined;
  private suppressClick = false;
  private dragClick = false;
  private dragTimer: ReturnType<typeof setTimeout> | undefined;
  private readonly undoStack: (() => void)[] = [];

  constructor(private readonly host: InteractionHost) {}

  attach(root: HTMLElement): void {
    this.detach();
    const on = <T extends Event>(target: EventTarget, type: string, fn: (e: T) => void): void => {
      target.addEventListener(type, fn as EventListener);
      this.cleanup.push(() => target.removeEventListener(type, fn as EventListener));
    };
    on<MouseEvent>(root, 'pointerdown', (e) => this.handlePointerDown(e));
    on<MouseEvent>(root, 'click', (e) => {
      // A drag ends with a click on the event; it must not open the event.
      if (this.dragClick) {
        this.dragClick = false;
        e.stopPropagation();
        return;
      }
      this.onClick(e);
    });
    root.addEventListener('click', this.captureClick, true);
    this.cleanup.push(() => root.removeEventListener('click', this.captureClick, true));
    on<KeyboardEvent>(root, 'keydown', (e) => this.onKeyDown(e));
    on<FocusEvent>(root, 'focusin', (e) => this.onFocusIn(e));
  }

  private readonly captureClick = (e: Event): void => {
    if (this.dragClick && (e.target as HTMLElement).closest('.war-calendar__event')) {
      this.dragClick = false;
      e.stopPropagation();
    }
  };
  private tracking: (() => void) | undefined;
  private touch: CalendarTouchHold | undefined;

  /** Long press is downloaded only where there is a touch screen. */
  private async loadTouch(): Promise<void> {
    const { CalendarTouchHold: Hold } = await import('./touch-hold.js');
    (this.touch ??= new Hold()).apply(this.host.root);
  }

  /** Listens on the document only while a pointer gesture is in progress. */
  private openTracking(): void {
    const root = this.host.root;
    if (!root || this.tracking) return;
    const doc = root.ownerDocument;
    const move = (e: Event): void => this.onPointerMove(e as MouseEvent);
    const up = (): void => {
      this.closeTracking();
      this.onPointerUp();
    };
    // Escape cancels a drag; touch cancels any gesture when the browser takes over to scroll.
    const key = (e: Event): void => {
      if (e.type !== 'pointercancel' && ((e as KeyboardEvent).key !== 'Escape' || !this.drag)) return;
      this.closeTracking();
      this.select_ = undefined;
      this.paintSelection();
      this.cancelDrag();
    };
    doc.addEventListener('pointercancel', key);
    doc.addEventListener('pointermove', move);
    doc.addEventListener('pointerup', up);
    doc.addEventListener('keydown', key);
    this.tracking = () => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', up);
      doc.removeEventListener('keydown', key);
      doc.removeEventListener('pointercancel', key);
      this.tracking = undefined;
    };
  }

  private closeTracking(): void {
    this.tracking?.();
    this.touch?.close();
  }

  detach(): void {
    for (const fn of this.cleanup) fn();
    this.cleanup = [];
    clearTimeout(this.dragTimer);
    this.closeTracking();
    this.select_ = undefined;
    this.drag = undefined;
  }

  // ---------------------------------------------------------------- public
  getSelection(): SelectionRange | null {
    return this.selection ? { ...this.selection } : null;
  }

  /** Selects a range programmatically and emits `select`. */
  select(start: Date, end: Date, allDay: boolean): boolean {
    const o = this.host.options();
    if (o.readOnly) return false;
    const range: SelectionRange = { start, end, allDay };
    if (o.selectAllow && !o.selectAllow(range)) return false;
    for (let day = new Date(start.getFullYear(), start.getMonth(), start.getDate()); day < end; day = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1)) {
      if (isDateDisabled(o, day)) return false;
    }
    this.selection = { start, end, allDay };
    this.paintSelection();
    this.host.fire('select', { start, end, allDay });
    if (o.editor) this.host.edit?.({ start, end, allDay });
    return true;
  }

  unselect(): void {
    if (!this.selection) return;
    this.selection = undefined;
    this.paintSelection();
    this.host.fire('unselect', {});
  }

  /** Registers a callback that undoes the latest change. */
  pushUndo(revert: () => void): void {
    this.undoStack.push(revert);
  }

  /** Undoes the most recent move or resize. */
  undo(): boolean {
    const revert = this.undoStack.pop();
    if (!revert) return false;
    revert();
    return true;
  }

  /** Re-applies selection, roving tabindex and edit handles after the body was rebuilt. */
  refresh(): void {
    this.paintSelection();
    this.applyRoving();
    this.applyHandles();
    if (this.host.root?.ownerDocument.defaultView?.navigator.maxTouchPoints) void this.loadTouch();
  }

  // ------------------------------------------------------------- selection
  private cellAt(e: MouseEvent): CellInfo | null {
    const doc = this.host.root?.ownerDocument;
    const hit = typeof doc?.elementFromPoint === 'function' ? doc.elementFromPoint(e.clientX, e.clientY) : null;
    const cell = (hit ?? (e.target as Element | null))?.closest?.<HTMLElement>(ANY_CELL);
    return cell ? infoOf(cell) : null;
  }

  private cellFor(date: string, minutes: number | null): HTMLElement | null {
    const root = this.host.root;
    if (!root) return null;
    if (minutes === null) return root.querySelector<HTMLElement>(`td.war-calendar__day[data-date="${date}"]`);
    return root.querySelector<HTMLElement>(`${SLOT_CELL}[data-date="${date}"][data-time="${formatTime(minutes)}"]`);
  }

  private rangeOf(a: CellInfo, b: CellInfo): { start: Date; end: Date; allDay: boolean } {
    if (a.minutes === null || b.minutes === null) {
      const { start, end } = orderedRange(dateFromIso(a.date), dateFromIso(b.date));
      return { start, end, allDay: true };
    }
    const step = this.host.slotMinutes();
    const lo = Math.min(a.minutes, b.minutes);
    const hi = Math.max(a.minutes, b.minutes) + step;
    const day = dateFromIso(a.date);
    return {
      start: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, lo),
      end: new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, hi),
      allDay: false,
    };
  }

  private paintSelection(range?: { start: Date; end: Date; allDay: boolean }): void {
    const root = this.host.root;
    if (!root) return;
    root.querySelectorAll<HTMLElement>('[data-selected]').forEach((el) => {
      el.removeAttribute('data-selected');
      el.removeAttribute('aria-selected');
      el.style.removeProperty('background');
    });
    const shown = range ?? this.selection;
    if (!shown || !this.host.options().selectMirror) return;
    const cells = root.querySelectorAll<HTMLElement>(ANY_CELL);
    cells.forEach((cell) => {
      const info = infoOf(cell);
      const day = dateFromIso(info.date);
      let inside: boolean;
      if (info.minutes === null) {
        inside = shown.allDay && day >= shown.start && day < shown.end;
      } else {
        const at = new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, info.minutes);
        const to = new Date(at.getTime() + this.host.slotMinutes() * 60_000);
        inside = !shown.allDay && at >= shown.start && to <= shown.end;
      }
      if (!inside) return;
      cell.dataset.selected = '';
      cell.setAttribute('aria-selected', 'true');
      cell.style.setProperty('background', HIGHLIGHT);
    });
  }

  // --------------------------------------------------------------- pointer
  private handlePointerDown(e: MouseEvent): void {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement;
    const handle = target.closest<HTMLElement>('.war-calendar__resize-handle');
    const eventEl = target.closest<HTMLElement>('.war-calendar__event[data-event-id]');
    if (eventEl) {
      const lift = (): void => {
        this.beginEventDrag(e, eventEl, handle);
        if (this.drag) this.openTracking();
      };
      // A resize handle already keeps the page still under a finger.
      if (this.touch && !handle) this.touch.open(e as PointerEvent, eventEl, lift);
      else lift();
      return;
    }
    if (target.closest('button, a, input, select, textarea, .war-calendar__popover')) return;
    const o = this.host.options();
    const cell = this.cellAt(e);
    if (!cell || !o.selectable || o.readOnly) return;
    if (isDateDisabled(o, dateFromIso(cell.date))) return;
    this.select_ = { anchor: cell, current: cell, startX: e.clientX, startY: e.clientY, moved: false };
    this.openTracking();
  }

  private onPointerMove(e: MouseEvent): void {
    if (this.drag) {
      this.moveDrag(e);
      return;
    }
    const state = this.select_;
    if (!state) return;
    const cell = this.cellAt(e);
    if (!cell) return;
    if (cell.minutes !== null && state.anchor.minutes !== null && cell.date !== state.anchor.date) return;
    const distance = Math.hypot(e.clientX - state.startX, e.clientY - state.startY);
    if (!state.moved && cell.element === state.anchor.element && distance < this.host.options().selectMinDistance) return;
    if (cell.element !== state.current.element) state.moved = true;
    state.current = cell;
    this.paintSelection(this.rangeOf(state.anchor, cell));
  }

  private onPointerUp(): void {
    if (this.drag) {
      this.endDrag();
      return;
    }
    const state = this.select_;
    if (!state) return;
    this.select_ = undefined;
    const range = this.rangeOf(state.anchor, state.current);
    if (state.moved) this.suppressClick = true;
    if (!this.select(range.start, range.end, range.allDay)) this.paintSelection();
  }

  private onClick(e: MouseEvent): void {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    const target = e.target as HTMLElement;
    if (target.closest('.war-calendar__event, button, a, input, select, textarea, .war-calendar__popover')) return;
    const cell = target.closest<HTMLElement>(ANY_CELL);
    if (!cell) return;
    this.activate(infoOf(cell), false);
  }

  /** Emits `dateclick` for a cell; `select` is handled by the pointer path unless `alsoSelect`. */
  private activate(info: CellInfo, alsoSelect: boolean): void {
    const o = this.host.options();
    const day = dateFromIso(info.date);
    if (isDateDisabled(o, day)) return;
    const date =
      info.minutes === null ? day : new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, info.minutes);
    this.setCursor({ date: info.date, minutes: info.minutes });
    if (o.editor && !o.selectable && !o.readOnly) this.host.edit?.({ start: date, allDay: info.minutes === null });
    if (alsoSelect && o.selectable) {
      const range = this.rangeOf(info, info);
      this.select(range.start, range.end, range.allDay);
    }
  }

  // ------------------------------------------------------------ event drag

  private editableKinds(event: EventApi): { move: boolean; resize: boolean } {
    const o = this.host.options();
    if (!o.editable || o.readOnly || event.isOccurrence) return { move: false, resize: false };
    const props = event.extendedProps as { editable?: unknown; startEditable?: unknown; durationEditable?: unknown };
    if (props.editable === false) return { move: false, resize: false };
    return {
      move: o.eventStartEditable && props.startEditable !== false,
      resize: o.eventDurationEditable && props.durationEditable !== false && this.host.view() !== 'month' && !event.allDay,
    };
  }

  private beginEventDrag(e: MouseEvent, el: HTMLElement, handle: HTMLElement | null): void {
    const event = this.host.getEvent(el.dataset.eventId ?? '');
    if (!event) return;
    const can = this.editableKinds(event);
    let kind: EditChange['kind'] | null = null;
    if (handle) kind = can.resize ? (handle.dataset.edge === 'start' ? 'resize-start' : 'resize-end') : null;
    else if (can.move) kind = 'move';
    if (!kind) return;
    const down = el.closest<HTMLElement>('[data-date]');
    this.drag = {
      pointerId: (e as PointerEvent).pointerId ?? 1,
      element: el,
      event,
      kind,
      startX: e.clientX,
      startY: e.clientY,
      downDate: down?.dataset.date ?? isoOf(event.start),
      dragging: false,
      days: 0,
      minutes: 0,
      target: null,
      ghost: null,
      copy: false,
    };
  }

  private moveDrag(e: MouseEvent): void {
    const d = this.drag;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.dragging) {
      if (Math.hypot(dx, dy) < 4) return;
      d.dragging = true;
      d.element.dataset.dragging = '';
      d.element.style.setProperty('opacity', '0.5');
      this.host.fire('eventdragstart', { event: d.event, kind: d.kind });
    }
    const month = this.host.view() === 'month' || d.event.allDay;
    const cell = this.cellAt(e);
    if (d.kind === 'move' && cell) {
      d.days = Math.round((dateFromIso(cell.date).getTime() - dateFromIso(d.downDate).getTime()) / 86_400_000);
      d.target = cell.element;
    }
    d.minutes = month ? 0 : (dy / this.host.slotHeight()) * this.host.slotMinutes();
    const copyKey = this.host.options().copyModifier;
    d.copy = copyKey !== null && (e as MouseEvent & Record<string, unknown>)[`${copyKey}Key`] === true;
    this.paintGhost(d);
  }

  private paintGhost(d: DragState): void {
    d.ghost?.remove();
    d.ghost = null;
    const o = this.host.options();
    if (!o.dragGhost || !d.target) return;
    const ghost = d.target.ownerDocument.createElement('div');
    ghost.className = 'war-calendar__ghost';
    ghost.setAttribute('aria-hidden', 'true');
    ghost.textContent = d.event.title;
    ghost.style.cssText =
      'position:absolute;inset-inline:0;inset-block-start:0;block-size:1.25rem;z-index:5;pointer-events:none;font-size:0.75rem;overflow:hidden;opacity:0.7;background:color-mix(in srgb, var(--war-color-primary, Highlight) 35%, transparent)';
    d.target.style.setProperty('position', 'relative');
    d.target.append(ghost);
    d.ghost = ghost;
  }

  private clearDrag(d: DragState): void {
    d.ghost?.remove();
    d.element.removeAttribute('data-dragging');
    d.element.style.removeProperty('opacity');
    this.drag = undefined;
  }

  private cancelDrag(): void {
    const d = this.drag;
    if (!d) return;
    this.clearDrag(d);
    if (d.dragging) this.host.fire('eventdragstop', { event: d.event, cancelled: true });
  }

  private endDrag(): void {
    const d = this.drag;
    if (!d) return;
    this.clearDrag(d);
    if (!d.dragging) return;
    this.suppressClick = true;
    this.dragClick = true;
    clearTimeout(this.dragTimer);
    this.dragTimer = setTimeout(() => {
      this.dragClick = false;
    }, 0);
    this.host.fire('eventdragstop', { event: d.event, cancelled: false });
    this.commit(d.event, d.kind, d.days, d.minutes, d.copy);
  }

  /** Applies a move or resize to an event after validating it. Used by pointer and keyboard paths. */
  commit(event: EventApi, kind: EditChange['kind'], days: number, minutes: number, copy = false): boolean {
    const o = this.host.options();
    const step = o.snapMinutes ?? this.host.slotMinutes();
    const allDay = event.allDay;
    const start = event.start;
    const end = event.end ?? event.renderEnd;
    const next = applyDrag({ kind, start, end, days, minutes, step, wholeDays: allDay });
    if (next.start.getTime() === start.getTime() && next.end.getTime() === end.getTime()) return false;
    const reject = (reason: InteractionEventMap['eventrejected']['reason']): false => {
      this.host.fire('eventrejected', { event, reason });
      this.host.announce(`Change rejected: ${reason}`);
      return false;
    };
    if (isDateDisabled(o, next.start) || isDateDisabled(o, new Date(next.end.getTime() - 1))) return reject('disabled-date');
    const reason = validateRange(next.start, next.end, {
      minDuration: o.eventMinDuration,
      maxDuration: o.eventMaxDuration,
      business: o.eventConstrainToBusinessHours ? o : null,
      overlap: o.eventOverlap,
      others: this.host.getEvents().map((x) => ({ id: x.id, start: x.start, end: x.renderEnd })),
      id: event.id,
      allDay,
    });
    if (reason) return reject(reason);

    const change: EditChange = {
      id: event.id,
      start: next.start,
      end: next.end,
      previousStart: start,
      previousEnd: event.end,
      kind,
      copy,
    };
    const verdict = o.eventAllow ? o.eventAllow(change) : true;
    const apply = (): EventApi | null => {
      if (copy) {
        return this.host.addEvent({
          id: `${event.id}-copy-${Date.now().toString(36)}`,
          title: event.title,
          start: next.start,
          end: next.end,
          allDay,
          extendedProps: { ...event.extendedProps },
        });
      }
      return this.host.updateEvent(event.id, { start: next.start, end: next.end, allDay });
    };
    const finish = (updated: EventApi | null): void => {
      if (!updated) return;
      const revert = (): void => {
        if (copy) this.host.fire('eventrejected', { event: updated, reason: 'not-allowed' });
        else this.host.updateEvent(event.id, { start, end: event.end, allDay });
      };
      if (!copy) this.undoStack.push(revert);
      this.host.announce(`${event.title} ${kind === 'move' ? 'moved' : 'resized'} to ${next.start.toLocaleString()}`);
      if (kind === 'move') this.host.fire('eventdrop', { event: updated, oldStart: start, oldEnd: event.end, copy, revert });
      else this.host.fire('eventresize', { event: updated, oldStart: start, oldEnd: event.end, side: kind === 'resize-start' ? 'start' : 'end', revert });
    };
    if (verdict === true) {
      finish(apply());
      return true;
    }
    if (verdict === false) return reject('not-allowed');
    // Async validation: show the change right away and roll it back if it is refused.
    const optimistic = apply();
    verdict.then(
      (allowed) => {
        if (allowed !== false) finish(optimistic);
        else {
          if (!copy) this.host.updateEvent(event.id, { start, end: event.end, allDay });
          else if (optimistic) this.host.fire('eventrejected', { event: optimistic, reason: 'not-allowed' });
          reject('not-allowed');
        }
      },
      () => {
        if (!copy) this.host.updateEvent(event.id, { start, end: event.end, allDay });
        reject('not-allowed');
      },
    );
    return true;
  }

  // -------------------------------------------------------------- keyboard

  private onFocusIn(e: FocusEvent): void {
    const cell = (e.target as HTMLElement).closest<HTMLElement>(ANY_CELL);
    if (cell) this.setCursor({ date: cell.dataset.date as string, minutes: cell.dataset.minutes === undefined ? null : Number(cell.dataset.minutes) }, false);
  }

  private setCursor(cursor: Cursor, focus = false): void {
    this.cursor = cursor;
    this.applyRoving();
    if (focus) this.cellFor(cursor.date, cursor.minutes)?.focus();
  }

  /** Gives exactly one cell `tabindex=0`; the cursor cell, today, or the first cell. */
  applyRoving(): void {
    const root = this.host.root;
    if (!root) return;
    const enabled = this.host.options().keyboardNavigation;
    const cells = [...root.querySelectorAll<HTMLElement>(ANY_CELL)];
    if (!enabled) {
      cells.forEach((c) => c.removeAttribute('tabindex'));
      return;
    }
    // The month grid owns its own roving tabindex (month.ts); only time-grid slots are managed here.
    if (this.host.view() === 'month') return;
    let active =
      (this.cursor && this.cellFor(this.cursor.date, this.cursor.minutes)) ??
      root.querySelector<HTMLElement>('[aria-current="date"]:is(td, .war-calendar__slot)') ??
      null;
    if (!active || !cells.includes(active)) active = cells[0] ?? null;
    for (const cell of cells) cell.tabIndex = cell === active ? 0 : -1;
  }

  /** Adds start and end resize handles to timed events that can be resized. */
  private applyHandles(): void {
    const root = this.host.root;
    if (!root) return;
    root.querySelectorAll<HTMLElement>('.war-calendar__resize-handle').forEach((h) => h.remove());
    if (this.host.view() === 'month') return;
    root.querySelectorAll<HTMLElement>('.war-calendar__event[data-event-id]').forEach((el) => {
      if (el.classList.contains('war-calendar__event--allday')) return;
      const event = this.host.getEvent(el.dataset.eventId ?? '');
      if (!event || !this.editableKinds(event).resize) return;
      for (const edge of ['start', 'end'] as const) {
        if (edge === 'start' && el.classList.contains('war-calendar__event--continues-before')) continue;
        if (edge === 'end' && el.classList.contains('war-calendar__event--continues-after')) continue;
        const handle = el.ownerDocument.createElement('span');
        handle.className = 'war-calendar__resize-handle';
        handle.dataset.edge = edge;
        handle.setAttribute('aria-hidden', 'true');
        handle.style.cssText = `position:absolute;inset-inline:0;${edge === 'start' ? 'inset-block-start' : 'inset-block-end'}:0;block-size:6px;cursor:ns-resize;touch-action:none`;
        el.append(handle);
      }
    });
  }

  private columns(): string[] {
    const root = this.host.root;
    if (!root) return [];
    return [...root.querySelectorAll<HTMLElement>('[role="columnheader"][data-date]')].map((c) => c.dataset.date as string);
  }

  private onKeyDown(e: KeyboardEvent): void {
    const target = e.target as HTMLElement;
    const eventEl = target.closest<HTMLElement>('.war-calendar__event[data-event-id]');
    if (eventEl && target === eventEl) {
      this.onEventKey(e, eventEl);
      return;
    }
    const cellEl = target.closest<HTMLElement>(ANY_CELL);
    const o = this.host.options();
    if (!cellEl || target !== cellEl || !o.keyboardNavigation) return;
    const info = infoOf(cellEl);
    if (e.key === 'Escape') {
      if (this.selection) {
        e.preventDefault();
        this.kbAnchor = undefined;
        this.unselect();
      }
      return;
    }
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (this.kbAnchor && this.selection) return;
      this.activate(info, true);
      return;
    }
    if (info.minutes === null) return; // month arrows are handled by the calendar itself
    const cursor: Cursor = { date: info.date, minutes: info.minutes };
    const win = this.host.slotWindow();
    if (e.key === 'PageDown' || e.key === 'PageUp') {
      e.preventDefault();
      this.host.step(e.key === 'PageDown' ? 1 : -1);
      this.focusAfterRender(cursor);
      return;
    }
    const next = moveTimeGrid(cursor, e.key, {
      rtl: this.host.rtl(),
      slotMinutes: this.host.slotMinutes(),
      minMinutes: win.min,
      maxMinutes: win.max,
      days: this.columns(),
    });
    if (!next) return;
    e.preventDefault();
    if (e.shiftKey && info.minutes !== null && o.selectable && !o.readOnly && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
      this.kbAnchor ??= cursor;
      const range = this.rangeOf(
        { element: cellEl, date: this.kbAnchor.date, minutes: this.kbAnchor.minutes },
        { element: cellEl, date: next.date, minutes: next.minutes },
      );
      this.select(range.start, range.end, false);
    } else {
      this.kbAnchor = undefined;
    }
    this.setCursor(next, false);
    if (this.cellFor(next.date, next.minutes)) {
      this.cellFor(next.date, next.minutes)?.focus();
    } else {
      this.host.goTo(dateFromIso(next.date));
      this.focusAfterRender(next);
    }
  }

  private focusAfterRender(cursor: Cursor): void {
    this.cursor = cursor;
    this.applyRoving();
    this.cellFor(cursor.date, cursor.minutes)?.focus();
  }

  /** Alt+arrows move a focused event, Alt+Shift+Up/Down resize its end. */
  private onEventKey(e: KeyboardEvent, el: HTMLElement): void {
    if (!e.altKey) return;
    const event = this.host.getEvent(el.dataset.eventId ?? '');
    if (!event) return;
    const can = this.editableKinds(event);
    const step = this.host.options().snapMinutes ?? this.host.slotMinutes();
    const rtl = this.host.rtl() ? -1 : 1;
    const month = this.host.view() === 'month' || event.allDay;
    let handled = false;
    if (e.shiftKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && can.resize) {
      handled = this.commit(event, 'resize-end', 0, e.key === 'ArrowDown' ? step : -step);
    } else if (!e.shiftKey && can.move) {
      if (e.key === 'ArrowRight') handled = this.commit(event, 'move', rtl, 0);
      else if (e.key === 'ArrowLeft') handled = this.commit(event, 'move', -rtl, 0);
      else if (!month && e.key === 'ArrowDown') handled = this.commit(event, 'move', 0, step);
      else if (!month && e.key === 'ArrowUp') handled = this.commit(event, 'move', 0, -step);
      else if (month && e.key === 'ArrowDown') handled = this.commit(event, 'move', 7, 0);
      else if (month && e.key === 'ArrowUp') handled = this.commit(event, 'move', -7, 0);
      else return;
    } else return;
    e.preventDefault();
    if (handled) {
      // The body re-renders; put focus back on the moved event.
      const id = event.id;
      queueMicrotask(() => this.host.root?.querySelector<HTMLElement>(`.war-calendar__event[data-event-id="${id}"]`)?.focus());
    }
  }
}
