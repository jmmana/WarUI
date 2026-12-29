/**
 * What a drag says before the drop: shaded slots, the ghost, the pointer and `dragValidity`
 * (CALE-A15-F16). It asks the same questions as the drop.
 */
import { getCellChange, getDayNumber, getMovedChange, getNewChange } from './drag-targets.js';
import type { EventApi } from './events.js';
import type { EditChange } from './extra-options.js';
import type { CalendarAttemptedChange, CalendarDragValidity, CalendarRejection, CalendarRuleGuardHost } from './rule-types.js';
import { dateFromIso, isDateDisabled } from './selection.js';
import { applyClamp } from './time-rules.js';

type Kind = EditChange['kind'];

interface Verdict {
  validity: CalendarDragValidity['validity'];
  reasons: CalendarRejection[];
  /** Set while `validity` is `checking`. */
  answer?: Promise<boolean>;
}

interface Drag {
  event: EventApi;
  kind: Kind;
  key: string;
  verdict: Verdict;
}

const CELLS = 'td.war-calendar__day[data-date], .war-calendar__slot[data-date][data-minutes]';
const SHADED = 'war-calendar__cell--invalid';
const HATCH = 'repeating-linear-gradient(-45deg, transparent 0 3px, color-mix(in srgb, var(--war-color-danger, currentColor) 35%, transparent) 3px 6px)';
/** Milliseconds of each frame the shading may take. */
const FRAME_BUDGET = 8;

export class CalendarDragFeedback {
  private drag: Drag | undefined;
  private origin: { x: number; y: number; date: string; cell: HTMLElement | null } | undefined;
  private pointer: MouseEvent | undefined;
  private frame = 0;
  private shading = 0;
  private isDropping = false;
  private isAllowAsync = false;
  /** Puts the pointer back, also when the calendar is destroyed during a drag. */
  private restoreCursor: (() => void) | undefined;
  private release: (() => void) | undefined;
  private readonly listened = new WeakSet<HTMLElement>();

  constructor(
    private readonly host: CalendarRuleGuardHost,
    private readonly getReasons: (change: CalendarAttemptedChange, source: EventApi | null) => CalendarRejection[],
    private readonly createReason: (rule: string) => CalendarRejection,
  ) {}

  /** Listens for the start of a gesture; called after each layout. */
  refresh(): void {
    const root = this.host.root();
    if (!root || !this.host.options().dragFeedback || this.listened.has(root)) return;
    this.listened.add(root);
    root.addEventListener('pointerdown', (e) => this.handlePress(e), true);
  }

  handleFire(type: string, detail: Record<string, unknown>): void {
    if (!this.host.options().dragFeedback) return;
    if (type === 'eventdragstart') {
      const { event, kind } = detail as { event: EventApi; kind: Kind };
      this.drag = { event, kind, key: '', verdict: { validity: 'valid', reasons: [] } };
      this.isAllowAsync = false;
      if (this.host.options().dragFeedback?.shadeInvalid) this.renderShading((cell) => getCellChange(this.host, this.drag!, cell));
      this.handleMove();
    } else if (type === 'eventdragstop') {
      this.isDropping = true;
      queueMicrotask(() => (this.isDropping = false));
      this.handleEnd();
    }
  }

  /** A step of a keyboard move is a drop on a target; the drop of a pointer was reported while dragging. */
  handleAttempt(change: CalendarAttemptedChange, event: EventApi | null, reasons: CalendarRejection[]): void {
    if (!event || this.drag || this.isDropping || !this.host.options().dragFeedback) return;
    this.emitValidity(event, change, { validity: reasons.length ? 'invalid' : 'valid', reasons });
  }

  destroy(): void {
    this.handleEnd();
    this.release?.();
  }

  private handlePress(e: PointerEvent): void {
    const root = this.host.root();
    const o = this.host.options();
    const target = e.target as Element;
    if (!root || e.button !== 0 || !o.dragFeedback) return;
    this.release?.();
    const cell = target.closest<HTMLElement>(CELLS);
    this.origin = { x: e.clientX, y: e.clientY, date: target.closest<HTMLElement>('[data-date]')?.dataset['date'] ?? '', cell };
    const doc = root.ownerDocument;
    const isCreating = !!cell && !target.closest('.war-calendar__event, button') && !!o.selectable && !o.readOnly && !!o.dragFeedback.shadeInvalid;
    let isShaded = false;
    const move = (event: Event): void => {
      this.pointer = event as MouseEvent;
      if (this.drag) this.handleMove();
      else if (isCreating && !isShaded) {
        isShaded = true;
        this.renderShading((slot) => getNewChange(this.host, slot));
      }
    };
    const up = (): void => {
      // The drag itself ends with `eventdragstop`; this one must not clear its state first.
      this.release?.();
      if (!this.drag) this.handleShadeReset();
    };
    doc.addEventListener('pointermove', move);
    doc.addEventListener('pointerup', up);
    doc.addEventListener('pointercancel', up);
    this.release = () => {
      doc.removeEventListener('pointermove', move);
      doc.removeEventListener('pointerup', up);
      doc.removeEventListener('pointercancel', up);
      this.release = undefined;
    };
  }

  /** Once per frame: the grid repaints the ghost on every pointer move, so it is marked after that. */
  private handleMove(): void {
    if (this.frame) return;
    this.frame = requestAnimationFrame(() => {
      this.frame = 0;
      this.renderTarget();
    });
  }

  private handleEnd(): void {
    this.drag = undefined;
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.handleShadeReset();
    this.host.root()?.querySelector('.war-calendar__drag-reason')?.remove();
    this.restoreCursor?.();
    this.restoreCursor = undefined;
  }

  /** The answer the drop would give. `isAsking` also calls `eventAllow`. */
  private getVerdict(change: CalendarAttemptedChange, isAsking: boolean): Verdict {
    const o = this.host.options();
    const event = this.drag?.event ?? null;
    const end = event?.end ?? event?.renderEnd;
    if (event && change.start.getTime() === event.start.getTime() && change.end.getTime() === end!.getTime()) return { validity: 'valid', reasons: [] };
    const refused = (reasons: CalendarRejection[]): Verdict => ({ validity: 'invalid', reasons });
    if (isDateDisabled(o, change.start) || isDateDisabled(o, new Date(change.end.getTime() - 1))) return refused([this.createReason('disabled-date')]);
    applyClamp(this.host, change);
    const reasons = this.getReasons(change, event);
    if (reasons.length) return refused(reasons);
    if (!event || !o.eventAllow || !isAsking) return { validity: 'valid', reasons };
    const answer = o.eventAllow({ id: event.id, start: change.start, end: change.end, previousStart: event.start, previousEnd: event.end, kind: this.drag!.kind, copy: change.kind === 'create' });
    if (typeof answer === 'boolean') return answer ? { validity: 'valid', reasons } : refused([this.createReason('not-allowed')]);
    this.isAllowAsync = true;
    return { validity: 'checking', reasons: [this.createReason('checking')], answer: answer.then((ok) => ok !== false, () => false) };
  }

  /** Shades the slots in slices of a frame, so a full week of many events does not stall the drag. */
  private renderShading(getChange: (cell: HTMLElement) => CalendarAttemptedChange | null): void {
    this.handleShadeReset();
    const cells = [...(this.host.root()?.querySelectorAll<HTMLElement>(CELLS) ?? [])];
    let index = 0;
    const slice = (): void => {
      const began = performance.now();
      while (index < cells.length && performance.now() - began < FRAME_BUDGET) {
        const cell = cells[index++]!;
        const change = getChange(cell);
        // An asynchronous `eventAllow` is not asked once per slot: the target alone is checked.
        if (!change || this.getVerdict(change, !this.isAllowAsync).validity !== 'invalid') continue;
        cell.classList.add(SHADED);
        cell.dataset['shadedOver'] = cell.style.backgroundImage;
        cell.style.backgroundImage = HATCH;
      }
      this.shading = index < cells.length ? requestAnimationFrame(slice) : 0;
    };
    slice();
  }

  private handleShadeReset(): void {
    cancelAnimationFrame(this.shading);
    this.shading = 0;
    for (const cell of this.host.root()?.querySelectorAll<HTMLElement>(`.${SHADED}`) ?? []) {
      cell.classList.remove(SHADED);
      cell.style.backgroundImage = cell.dataset['shadedOver'] ?? '';
      delete cell.dataset['shadedOver'];
    }
  }

  /** The change under the pointer, computed as the drop computes it. */
  private getTargetChange(pointer: MouseEvent): CalendarAttemptedChange {
    const { event, kind } = this.drag!;
    const doc = this.host.root()?.ownerDocument;
    const hit = typeof doc?.elementFromPoint === 'function' ? doc.elementFromPoint(pointer.clientX, pointer.clientY) : null;
    const cell = (hit ?? (pointer.target as Element | null))?.closest?.<HTMLElement>(CELLS);
    const isTimed = !event.allDay && !!this.host.root()?.querySelector('.war-calendar__slot');
    const days = kind === 'move' && cell && this.origin ? getDayNumber(dateFromIso(cell.dataset['date']!)) - getDayNumber(dateFromIso(this.origin.date)) : 0;
    const minutes = isTimed && this.origin ? (pointer.clientY - this.origin.y) / this.host.pixelsPerMinute() : 0;
    const key = this.host.options().copyModifier;
    return getMovedChange(this.host, this.drag!, days, minutes, !!key && !!(pointer as unknown as Record<string, unknown>)[`${key}Key`]);
  }

  private renderTarget(): void {
    const drag = this.drag;
    const pointer = this.pointer;
    if (!drag || !pointer) return;
    const change = this.getTargetChange(pointer);
    const key = `${change.start.getTime()} ${change.end.getTime()} ${change.kind}`;
    if (key !== drag.key) {
      drag.key = key;
      drag.verdict = this.getVerdict(change, true);
      this.emitValidity(drag.event, change, drag.verdict);
      const { answer } = drag.verdict;
      void answer?.then((isAllowed) => {
        if (this.drag !== drag || drag.key !== key) return;
        drag.verdict = isAllowed ? { validity: 'valid', reasons: [] } : { validity: 'invalid', reasons: [this.createReason('not-allowed')] };
        this.emitValidity(drag.event, change, drag.verdict);
        this.handleMove();
      });
    }
    this.renderVerdict(drag.verdict, pointer);
  }

  private emitValidity(event: EventApi, change: CalendarAttemptedChange, { validity, reasons }: Verdict): void {
    this.host.emit('dragValidity', { event, start: change.start, end: change.end, validity, reasons } as never);
  }

  /** Marks the ghost and, with `cursor`, the pointer and the reason beside it. */
  private renderVerdict({ validity, reasons }: Verdict, pointer: MouseEvent): void {
    const root = this.host.root()!;
    const ghost = root.querySelector<HTMLElement>('.war-calendar__ghost');
    if (ghost) {
      ghost.dataset['validity'] = validity;
      const icon = { valid: '', invalid: '✕ ', checking: '… ' }[validity];
      ghost.textContent = icon + this.drag!.event.title;
      ghost.style.outline = validity === 'invalid' ? '2px solid var(--war-color-danger, currentColor)' : '';
    }
    if (!this.host.options().dragFeedback?.cursor) return;
    const body = root.ownerDocument.body;
    const before = body.style.cursor;
    this.restoreCursor ??= () => void (body.style.cursor = before);
    body.style.cursor = { valid: 'grabbing', invalid: 'not-allowed', checking: 'progress' }[validity];
    let note = root.querySelector<HTMLElement>('.war-calendar__drag-reason');
    if (!reasons.length) return note?.remove();
    if (!note) {
      note = root.ownerDocument.createElement('div');
      note.className = 'war-calendar__drag-reason';
      // The drop announces the reason; this label only follows the pointer.
      note.setAttribute('aria-hidden', 'true');
      note.style.cssText = 'position:fixed;z-index:30;pointer-events:none;max-inline-size:18rem;padding:0.25rem 0.5rem;font-size:0.75rem;border:1px solid var(--war-color-border, currentColor);border-radius:0.25rem;background:var(--war-color-surface, Canvas);color:var(--war-color-on-surface, CanvasText)';
      root.append(note);
    }
    note.textContent = reasons.map((reason) => reason.message).join(' ');
    note.style.left = `${pointer.clientX + 12}px`;
    note.style.top = `${pointer.clientY + 16}px`;
  }
}
