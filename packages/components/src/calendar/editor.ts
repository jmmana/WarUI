import type { EventApi, EventInput } from './events.js';
import type { EditorContext, ExtraOptions, SelectionRange } from './extra-options.js';

/**
 * Built-in event details view and editor dialog (CALE-A13). The dialog is a
 * labelled `role="dialog"` inside the calendar root; focus moves in on open
 * and returns to the opener on close.
 */

export interface EditorEventMap {
  beforeeventcreate: { start: Date; end: Date; allDay: boolean; title: string };
  eventcreate: { event: EventApi };
  beforeeventupdate: { event: EventApi; patch: Partial<EventInput> };
  eventupdate: { event: EventApi; previous: EventApi };
  beforeeventdelete: { event: EventApi };
  eventdelete: { event: EventApi };
  editoropen: { event: EventApi | null; mode: 'details' | 'edit' };
  editorclose: { saved: boolean };
}

export type EditorOptions = Pick<
  ExtraOptions,
  'editor' | 'newEventDefaults' | 'editorFields' | 'editorRender' | 'eventCommit' | 'confirmDiscard' | 'readOnly'
>;

export interface EditorHost {
  readonly root: HTMLElement | undefined;
  options(): EditorOptions;
  defaultDuration(): number;
  getEvent(id: string): EventApi | null;
  addEvent(input: EventInput): EventApi | null;
  updateEvent(id: string, patch: Partial<EventInput>): EventApi | null;
  removeEvent(id: string): boolean;
  fire<K extends keyof EditorEventMap>(type: K, detail: EditorEventMap[K]): boolean;
  announce(text: string): void;
  pushUndo(revert: () => void): void;
}

export type EditorTarget =
  | { readonly id: string; readonly mode?: 'details' | 'edit' }
  | { readonly start: Date; readonly end?: Date; readonly allDay?: boolean };

const pad = (n: number): string => String(n).padStart(2, '0');
const dateValue = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dateTimeValue = (d: Date): string => `${dateValue(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

function parseValue(value: string, allDay: boolean): Date | null {
  if (!value) return null;
  const date = new Date(allDay ? `${value}T00:00:00` : value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export class Editor {
  private dialog: HTMLElement | undefined;
  private opener: HTMLElement | null = null;
  private toastTimer: ReturnType<typeof setTimeout> | undefined;
  private seq = 0;

  constructor(private readonly host: EditorHost) {}

  get isOpen(): boolean {
    return this.dialog !== undefined;
  }

  /** Opens the details view or the form for an event, or a form for a new one. */
  open(target: EditorTarget): boolean {
    const root = this.host.root;
    if (!root) return false;
    const o = this.host.options();
    this.close(false);
    const doc = root.ownerDocument;
    this.opener = doc.activeElement as HTMLElement | null;
    if ('id' in target) {
      const event = this.host.getEvent(target.id);
      if (!event) return false;
      const mode = target.mode ?? 'details';
      if (mode === 'edit' && !this.canEdit(event)) return false;
      this.show(mode === 'edit' ? this.form(event) : this.details(event), mode, event);
      return true;
    }
    if (o.readOnly) return false;
    const range: SelectionRange = {
      start: target.start,
      end:
        target.end ??
        (target.allDay
          ? new Date(target.start.getFullYear(), target.start.getMonth(), target.start.getDate() + 1)
          : new Date(target.start.getTime() + this.host.defaultDuration())),
      allDay: target.allDay ?? false,
    };
    this.show(this.form(null, range), 'edit', null);
    return true;
  }

  close(restore = true, saved = false): void {
    const dialog = this.dialog;
    if (!dialog) return;
    this.dialog = undefined;
    dialog.remove();
    if (restore && this.opener && this.opener.isConnected) this.opener.focus();
    this.opener = null;
    this.host.fire('editorclose', { saved });
  }

  dispose(): void {
    clearTimeout(this.toastTimer);
    this.dialog?.remove();
    this.dialog = undefined;
  }

  private canEdit(event: EventApi): boolean {
    const props = event.extendedProps as { editable?: unknown; deletable?: unknown };
    return !this.host.options().readOnly && props.editable !== false;
  }

  private canDelete(event: EventApi): boolean {
    const props = event.extendedProps as { deletable?: unknown };
    return this.canEdit(event) && props.deletable !== false;
  }

  private show(content: HTMLElement, mode: 'details' | 'edit', event: EventApi | null): void {
    const root = this.host.root as HTMLElement;
    const doc = root.ownerDocument;
    const dialog = doc.createElement('div');
    dialog.className = 'war-calendar__editor';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.id = `war-cal-editor-${(this.seq += 1)}`;
    dialog.setAttribute('aria-labelledby', `${dialog.id}-title`);
    dialog.dataset.mode = mode;
    dialog.style.cssText =
      'position:absolute;inset-block-start:2rem;inset-inline:0;margin-inline:auto;inline-size:min(24rem,90%);z-index:20;box-sizing:border-box;padding:1rem;background:var(--war-cal-body-bg,Canvas);color:var(--war-cal-fg,CanvasText);border:1px solid currentColor;border-radius:var(--war-radius-md,0.375rem);box-shadow:var(--war-shadow-md,0 4px 16px color-mix(in srgb, currentColor 25%, transparent))';
    dialog.append(content);
    dialog.addEventListener('keydown', (e) => this.onKeyDown(e, dialog));
    root.append(dialog);
    this.dialog = dialog;
    this.host.fire('editoropen', { event, mode });
    const first = dialog.querySelector<HTMLElement>('input:not([type=hidden]), select, textarea, button');
    first?.focus();
  }

  private onKeyDown(e: KeyboardEvent, dialog: HTMLElement): void {
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.requestClose(dialog);
      return;
    }
    if (e.key !== 'Tab') return;
    const items = [...dialog.querySelectorAll<HTMLElement>('input, select, textarea, button')].filter((el) => !el.hidden && !(el as HTMLInputElement).disabled);
    if (items.length === 0) return;
    const first = items[0] as HTMLElement;
    const last = items[items.length - 1] as HTMLElement;
    const active = dialog.ownerDocument.activeElement;
    if (e.shiftKey && active === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && active === last) {
      e.preventDefault();
      first.focus();
    }
  }

  private requestClose(dialog: HTMLElement): void {
    const form = dialog.querySelector<HTMLFormElement>('form');
    if (form?.dataset.dirty === 'true' && this.host.options().confirmDiscard) {
      this.confirm(dialog, 'Discard your changes?', 'Discard', () => this.close());
      return;
    }
    this.close();
  }

  private heading(doc: Document, text: string, id?: string): HTMLElement {
    const h = doc.createElement('h3');
    h.textContent = text;
    h.style.cssText = 'margin:0 0 0.5rem';
    if (id) h.id = id;
    return h;
  }

  private button(doc: Document, label: string, run: () => void, type: 'button' | 'submit' = 'button'): HTMLButtonElement {
    const b = doc.createElement('button');
    b.type = type;
    b.textContent = label;
    if (type === 'button') b.addEventListener('click', run);
    return b;
  }

  /** Inline confirmation replacing the action row; used for delete and discard. */
  private confirm(dialog: HTMLElement, message: string, label: string, run: () => void): void {
    dialog.querySelector('.war-calendar__confirm')?.remove();
    const doc = dialog.ownerDocument;
    const box = doc.createElement('div');
    box.className = 'war-calendar__confirm';
    box.setAttribute('role', 'alertdialog');
    box.setAttribute('aria-label', message);
    const text = doc.createElement('p');
    text.textContent = message;
    const yes = this.button(doc, label, () => {
      box.remove();
      run();
    });
    const no = this.button(doc, 'Keep editing', () => {
      box.remove();
    });
    no.dataset.action = 'cancel-confirm';
    yes.dataset.action = 'confirm';
    box.append(text, yes, no);
    dialog.append(box);
    no.focus();
  }

  private details(event: EventApi): HTMLElement {
    const doc = (this.host.root as HTMLElement).ownerDocument;
    const wrap = doc.createElement('div');
    const title = this.heading(doc, event.title, undefined);
    title.id = `${this.dialogId()}-title`;
    const when = doc.createElement('p');
    const fmt = new Intl.DateTimeFormat(undefined, event.allDay ? { dateStyle: 'full' } : { dateStyle: 'full', timeStyle: 'short' });
    when.textContent = event.allDay ? fmt.format(event.start) : `${fmt.format(event.start)} - ${new Intl.DateTimeFormat(undefined, { timeStyle: 'short' }).format(event.renderEnd)}`;
    wrap.append(title, when);
    const description = (event.extendedProps as { description?: unknown }).description;
    if (typeof description === 'string' && description) {
      const p = doc.createElement('p');
      p.className = 'war-calendar__editor-description';
      p.textContent = description;
      wrap.append(p);
    }
    const actions = doc.createElement('div');
    if (this.canEdit(event)) {
      const edit = this.button(doc, 'Edit', () => this.open({ id: event.id, mode: 'edit' }));
      edit.dataset.action = 'edit';
      const dup = this.button(doc, 'Duplicate', () => this.duplicate(event));
      dup.dataset.action = 'duplicate';
      actions.append(edit, dup);
    }
    if (this.canDelete(event)) {
      const del = this.button(doc, 'Delete', () => this.askDelete(event));
      del.dataset.action = 'delete';
      actions.append(del);
    }
    const close = this.button(doc, 'Close', () => this.close());
    close.dataset.action = 'close';
    actions.append(close);
    wrap.append(actions);
    return wrap;
  }

  private dialogId(): string {
    return `war-cal-editor-${this.seq + 1}`;
  }

  private askDelete(event: EventApi): void {
    const dialog = this.dialog;
    if (!dialog) return;
    this.confirm(dialog, `Delete "${event.title}"?`, 'Delete', () => this.remove(event));
  }

  /** Deletes an event after the cancelable `beforeeventdelete`; offers undo. */
  remove(event: EventApi): boolean {
    if (!this.host.fire('beforeeventdelete', { event })) return false;
    const commit = this.host.options().eventCommit;
    const snapshot = this.snapshot(event);
    if (!this.host.removeEvent(event.id)) return false;
    this.host.fire('eventdelete', { event });
    const restore = (): void => {
      this.host.addEvent(snapshot);
    };
    this.host.pushUndo(restore);
    this.close(true, true);
    this.toast(`"${event.title}" deleted`, restore);
    if (commit) {
      commit({ type: 'delete', event }).catch(() => {
        restore();
        this.host.announce(`Deleting "${event.title}" failed; it was restored.`);
      });
    }
    return true;
  }

  private snapshot(event: EventApi): EventInput {
    return {
      id: event.id,
      title: event.title,
      start: event.start,
      end: event.end,
      allDay: event.allDay,
      color: event.color,
      backgroundColor: event.backgroundColor,
      borderColor: event.borderColor,
      textColor: event.textColor,
      classNames: [...event.classNames],
      extendedProps: { ...event.extendedProps },
    };
  }

  /** Creates a copy of an event one step later in the same series of fields. */
  duplicate(event: EventApi): EventApi | null {
    if (!this.canEdit(event)) return null;
    const input: EventInput = { ...this.snapshot(event), id: `${event.id}-copy-${Date.now().toString(36)}${this.seq}`, title: `${event.title} (copy)` };
    if (!this.host.fire('beforeeventcreate', { start: event.start, end: event.renderEnd, allDay: event.allDay, title: input.title ?? '' })) return null;
    const created = this.host.addEvent(input);
    if (created) {
      this.host.fire('eventcreate', { event: created });
      this.host.pushUndo(() => this.host.removeEvent(created.id));
      this.host.announce(`Duplicated "${event.title}"`);
      this.close(true, true);
    }
    return created;
  }

  private toast(message: string, undo: () => void): void {
    const root = this.host.root;
    if (!root) return;
    clearTimeout(this.toastTimer);
    root.querySelector('.war-calendar__toast')?.remove();
    const doc = root.ownerDocument;
    const toast = doc.createElement('div');
    toast.className = 'war-calendar__toast';
    toast.setAttribute('role', 'status');
    toast.style.cssText = 'position:absolute;inset-block-end:0.5rem;inset-inline-start:0.5rem;z-index:20;padding:0.5rem;background:var(--war-cal-body-bg,Canvas);border:1px solid currentColor';
    const text = doc.createElement('span');
    text.textContent = message;
    const undoButton = this.button(doc, 'Undo', () => {
      undo();
      toast.remove();
    });
    undoButton.dataset.action = 'undo';
    toast.append(text, ' ', undoButton);
    root.append(toast);
    this.toastTimer = setTimeout(() => toast.remove(), 8000);
  }

  private form(event: EventApi | null, range?: SelectionRange): HTMLElement {
    const o = this.host.options();
    const root = this.host.root as HTMLElement;
    const doc = root.ownerDocument;
    const defaults = !event && o.newEventDefaults
      ? typeof o.newEventDefaults === 'function' ? o.newEventDefaults(range as SelectionRange) : o.newEventDefaults
      : {};
    const start = event?.start ?? range?.start ?? new Date();
    const end = event?.renderEnd ?? range?.end ?? new Date(start.getTime() + this.host.defaultDuration());
    const allDay = event?.allDay ?? range?.allDay ?? defaults.allDay ?? false;
    const id = `war-cal-editor-${this.seq + 1}`;
    const wrap = doc.createElement('div');
    wrap.append(this.heading(doc, event ? 'Edit event' : 'New event', `${id}-title`));

    const context: EditorContext = {
      event,
      start,
      end,
      allDay,
      save: (values) => this.commitForm(event, values),
      close: () => this.close(),
    };
    if (o.editorRender) {
      wrap.append(o.editorRender(context));
      return wrap;
    }

    const form = doc.createElement('form');
    form.noValidate = true;
    const error = doc.createElement('p');
    error.setAttribute('role', 'alert');
    error.className = 'war-calendar__editor-error';
    error.id = `${id}-error`;
    const field = (label: string, input: HTMLElement): HTMLLabelElement => {
      const l = doc.createElement('label');
      l.style.cssText = 'display:block;margin-block:0.25rem';
      l.append(`${label} `, input);
      return l;
    };
    const title = doc.createElement('input');
    title.name = 'title';
    title.type = 'text';
    title.required = true;
    title.value = event?.title ?? (typeof defaults.title === 'string' ? defaults.title : '');
    title.setAttribute('aria-describedby', error.id);
    const allDayBox = doc.createElement('input');
    allDayBox.type = 'checkbox';
    allDayBox.name = 'allDay';
    allDayBox.checked = allDay;
    const startInput = doc.createElement('input');
    startInput.name = 'start';
    const endInput = doc.createElement('input');
    endInput.name = 'end';
    const setTypes = (): void => {
      const isAll = allDayBox.checked;
      const type = isAll ? 'date' : 'datetime-local';
      const parse = (v: string, whole: boolean): Date | null => parseValue(v, whole);
      const prevStart = parse(startInput.value, startInput.type === 'date') ?? start;
      const prevEnd = parse(endInput.value, endInput.type === 'date') ?? end;
      startInput.type = type;
      endInput.type = type;
      const showEnd = isAll ? new Date(prevEnd.getTime() - (prevEnd > prevStart ? 86_400_000 : 0)) : prevEnd;
      startInput.value = isAll ? dateValue(prevStart) : dateTimeValue(prevStart);
      endInput.value = isAll ? dateValue(showEnd < prevStart ? prevStart : showEnd) : dateTimeValue(prevEnd);
    };
    startInput.type = allDay ? 'date' : 'datetime-local';
    endInput.type = startInput.type;
    startInput.value = allDay ? dateValue(start) : dateTimeValue(start);
    endInput.value = allDay ? dateValue(new Date(end.getTime() - (end > start ? 86_400_000 : 0))) : dateTimeValue(end);
    allDayBox.addEventListener('change', setTypes);
    const description = doc.createElement('textarea');
    description.name = 'description';
    description.value = typeof (event?.extendedProps as { description?: unknown } | undefined)?.description === 'string' ? ((event?.extendedProps as { description: string }).description) : '';

    form.append(field('Title', title), field('All day', allDayBox), field('Start', startInput), field('End', endInput), field('Description', description));
    const customs: { name: string; input: HTMLInputElement | HTMLSelectElement; required: boolean; type: string }[] = [];
    for (const f of o.editorFields) {
      const type = f.type ?? 'text';
      let input: HTMLInputElement | HTMLSelectElement;
      if (type === 'select') {
        const select = doc.createElement('select');
        const option = (label: string): HTMLOptionElement => {
          const o2 = doc.createElement('option');
          o2.value = label;
          o2.textContent = label;
          return o2;
        };
        select.append(option(''));
        for (const item of f.options ?? []) select.append(option(item));
        input = select;
      } else {
        const i = doc.createElement('input');
        i.type = type;
        input = i;
      }
      input.name = f.name;
      const current = (event?.extendedProps as Record<string, unknown> | undefined)?.[f.name];
      if (type === 'checkbox') (input as HTMLInputElement).checked = current === true;
      else if (current !== undefined) input.value = String(current);
      customs.push({ name: f.name, input, required: f.required === true, type });
      form.append(field(f.label, input));
    }
    form.append(error);
    const actions = doc.createElement('div');
    const save = this.button(doc, 'Save', () => {}, 'submit');
    save.dataset.action = 'save';
    const cancel = this.button(doc, 'Cancel', () => {
      if (this.dialog) this.requestClose(this.dialog);
    });
    cancel.dataset.action = 'cancel';
    actions.append(save, cancel);
    if (event && this.canDelete(event)) {
      const del = this.button(doc, 'Delete', () => this.askDelete(event));
      del.dataset.action = 'delete';
      actions.append(del);
    }
    form.append(actions);
    form.addEventListener('input', () => {
      form.dataset.dirty = 'true';
    });
    form.addEventListener('change', () => {
      form.dataset.dirty = 'true';
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const isAll = allDayBox.checked;
      const s = parseValue(startInput.value, isAll);
      let en = parseValue(endInput.value, isAll);
      const fail = (message: string, focus: HTMLElement): void => {
        error.textContent = message;
        focus.setAttribute('aria-invalid', 'true');
        focus.focus();
      };
      form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
      if (!title.value.trim()) return fail('Title is required.', title);
      if (!s) return fail('Start is required.', startInput);
      if (!en) return fail('End is required.', endInput);
      if (isAll) en = new Date(en.getFullYear(), en.getMonth(), en.getDate() + 1);
      if (isAll ? en <= s : en <= s) return fail('End must be after start.', endInput);
      const extendedProps: Record<string, unknown> = { ...(event?.extendedProps ?? {}) };
      if (description.value) extendedProps.description = description.value;
      else delete extendedProps.description;
      for (const c of customs) {
        const value = c.type === 'checkbox' ? (c.input as HTMLInputElement).checked : c.type === 'number' && c.input.value !== '' ? Number(c.input.value) : c.input.value;
        if (c.required && (value === '' || value === false)) return fail(`${c.name} is required.`, c.input);
        extendedProps[c.name] = value;
      }
      error.textContent = '';
      this.commitForm(event, { title: title.value.trim(), start: s, end: en, allDay: isAll, extendedProps });
    });
    wrap.append(form);
    return wrap;
  }

  /** Creates or updates an event from form values; returns `false` when a handler cancelled. */
  commitForm(
    event: EventApi | null,
    values: { title: string; start: Date; end: Date; allDay: boolean; extendedProps?: Record<string, unknown> },
  ): boolean {
    const commit = this.host.options().eventCommit;
    if (!event) {
      if (!this.host.fire('beforeeventcreate', { start: values.start, end: values.end, allDay: values.allDay, title: values.title })) {
        this.host.announce('Creating the event was cancelled.');
        return false;
      }
      const created = this.host.addEvent({
        id: `evt-${Date.now().toString(36)}-${this.seq}${Math.floor(Math.random() * 1e6).toString(36)}`,
        ...values,
        ...(this.defaultsFor(values)),
      });
      if (!created) return false;
      this.host.fire('eventcreate', { event: created });
      this.host.pushUndo(() => this.host.removeEvent(created.id));
      this.close(true, true);
      this.host.announce(`"${created.title}" created`);
      commit?.({ type: 'create', event: created }).catch(() => {
        this.host.removeEvent(created.id);
        this.host.announce(`Saving "${created.title}" failed; it was removed.`);
      });
      return true;
    }
    const patch: Partial<EventInput> = { ...values };
    if (!this.host.fire('beforeeventupdate', { event, patch })) {
      this.host.announce('Saving the event was cancelled.');
      return false;
    }
    const before = this.snapshot(event);
    const updated = this.host.updateEvent(event.id, patch);
    if (!updated) return false;
    this.host.fire('eventupdate', { event: updated, previous: event });
    const revert = (): void => {
      this.host.updateEvent(event.id, before);
    };
    this.host.pushUndo(revert);
    this.close(true, true);
    this.host.announce(`"${updated.title}" saved`);
    commit?.({ type: 'update', event: updated }).catch(() => {
      revert();
      this.host.announce(`Saving "${updated.title}" failed; the change was reverted.`);
    });
    return true;
  }

  private defaultsFor(values: { start: Date; end: Date; allDay: boolean }): Partial<EventInput> {
    const d = this.host.options().newEventDefaults;
    const resolved = typeof d === 'function' ? d({ start: values.start, end: values.end, allDay: values.allDay }) : d;
    if (!resolved) return {};
    const rest: Partial<EventInput> = { ...resolved };
    for (const key of ['title', 'start', 'end', 'allDay'] as const) delete rest[key];
    return rest;
  }
}
