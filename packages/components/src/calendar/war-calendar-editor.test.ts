import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { WarCalendar, type WarCalendarEventMap } from './war-calendar.js';

let host: HTMLElement;
let calendar: WarCalendar | undefined;
let hit: Element | null = null;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout'] });
  vi.setSystemTime(new Date(2024, 1, 29, 12));
  host = document.createElement('div');
  document.body.append(host);
  (document as unknown as { elementFromPoint: () => Element | null }).elementFromPoint = () => hit;
});

afterEach(() => {
  calendar?.unmount();
  calendar = undefined;
  host.remove();
  hit = null;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const EVENTS = [{ id: 'e1', title: 'Standup', start: '2024-02-12T10:00', end: '2024-02-12T11:00', extendedProps: { description: 'Daily sync' } }];
const make = (options: ConstructorParameters<typeof WarCalendar>[1] = {}): WarCalendar => {
  calendar = new WarCalendar(host, { editor: true, events: EVENTS, ...options });
  calendar.mount();
  return calendar;
};
const record = <K extends keyof WarCalendarEventMap>(c: WarCalendar, type: K): WarCalendarEventMap[K][] => {
  const list: WarCalendarEventMap[K][] = [];
  c.on(type, (detail) => {
    list.push(detail);
  });
  return list;
};
const dialog = (): HTMLElement | null => host.querySelector('.war-calendar__editor');
const action = (name: string): HTMLButtonElement | null => host.querySelector(`[data-action="${name}"]`);
const input = (name: string): HTMLInputElement => host.querySelector(`.war-calendar__editor [name="${name}"]`) as HTMLInputElement;
const day = (iso: string): HTMLElement => host.querySelector(`td.war-calendar__day[data-date="${iso}"]`) as HTMLElement;
const submit = (): void => {
  host.querySelector('.war-calendar__editor form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
};
const flush = async (): Promise<void> => {
  await Promise.resolve();
  await Promise.resolve();
};
const fire = (target: EventTarget, type: string, init: MouseEventInit = {}): void => {
  target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, ...init }));
};

describe('CALE-A13-F01, F09 and F10 create from a slot, defaults and validation', () => {
  it('opens a prefilled editor when a day is clicked and creates the event', () => {
    const c = make({ newEventDefaults: { title: 'Meeting', color: 'var(--war-cal-test-color)' } });
    const created = record(c, 'eventcreate');
    day('2024-02-20').click();
    expect(dialog()?.getAttribute('role')).toBe('dialog');
    expect(input('title').value).toBe('Meeting');
    expect(input('start').type).toBe('date');
    submit();
    expect(dialog()).toBeNull();
    expect(created).toHaveLength(1);
    expect(created[0]?.event.title).toBe('Meeting');
    expect(created[0]?.event.color).toBe('var(--war-cal-test-color)');
    expect(c.getEvents().some((e) => e.title === 'Meeting')).toBe(true);
  });

  it('validates the title and the time range', () => {
    make();
    day('2024-02-20').click();
    input('title').value = '  ';
    submit();
    expect(host.querySelector('[role="alert"]')?.textContent).toBe('Title is required.');
    expect(input('title').getAttribute('aria-invalid')).toBe('true');
    input('title').value = 'Review';
    calendar?.closeEditor();
    calendar?.openEditor({ start: new Date(2024, 1, 20, 9) });
    input('title').value = 'Review';
    input('end').value = input('start').value;
    submit();
    expect(host.querySelector('[role="alert"]')?.textContent).toBe('End must be after start.');
    expect(dialog()).not.toBeNull();
  });

  it('does not open the editor when it is off or the calendar is read-only', () => {
    make({ editor: false });
    day('2024-02-20').click();
    expect(dialog()).toBeNull();
    calendar?.unmount();
    make({ readOnly: true });
    day('2024-02-20').click();
    expect(dialog()).toBeNull();
  });
});

describe('CALE-A13-F02 drag-select to create', () => {
  it('opens the editor with the selected range', () => {
    make({ view: 'day', selectable: true });
    const slot = (t: string): HTMLElement => host.querySelector(`.war-calendar__slot[data-time="${t}"]`) as HTMLElement;
    hit = slot('09:00');
    fire(slot('09:00'), 'pointerdown', { clientX: 0, clientY: 0 });
    hit = slot('10:00');
    fire(document, 'pointermove', { clientX: 0, clientY: 40 });
    fire(document, 'pointerup', { clientX: 0, clientY: 40 });
    expect(input('start').value).toBe('2024-02-29T09:00');
    expect(input('end').value).toBe('2024-02-29T10:30');
  });
});

describe('CALE-A13-F04 and F24 details view and programmatic API', () => {
  it('shows read-only details on event click and restores focus on close', () => {
    make();
    const el = host.querySelector<HTMLElement>('[data-event-id="e1"]') as HTMLElement;
    el.focus();
    el.click();
    expect(dialog()?.dataset.mode).toBe('details');
    expect(dialog()?.textContent).toContain('Standup');
    expect(dialog()?.textContent).toContain('Daily sync');
    action('close')?.click();
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(el);
  });

  it('opens and closes through the API', () => {
    const c = make();
    expect(c.openEditor({ id: 'missing' })).toBe(false);
    expect(c.openEditor({ id: 'e1', mode: 'edit' })).toBe(true);
    expect(dialog()?.dataset.mode).toBe('edit');
    expect(input('title').value).toBe('Standup');
    c.closeEditor();
    expect(dialog()).toBeNull();
    expect(c.openEditor({ start: new Date(2024, 1, 5, 9) })).toBe(true);
    expect(input('start').value).toBe('2024-02-05T09:00');
  });
});

describe('CALE-A13-F05 and F06 editing and the all-day toggle', () => {
  it('updates an event and keeps extra properties', () => {
    const c = make();
    const updated = record(c, 'eventupdate');
    c.openEditor({ id: 'e1', mode: 'edit' });
    input('title').value = 'Retro';
    input('description').value = 'New notes';
    submit();
    const event = c.getEventById('e1');
    expect(event?.title).toBe('Retro');
    expect(event?.extendedProps.description).toBe('New notes');
    expect(updated[0]?.previous.title).toBe('Standup');
  });

  it('switches to date inputs for all-day events and stores an exclusive end', () => {
    const c = make();
    c.openEditor({ id: 'e1', mode: 'edit' });
    const box = input('allDay');
    box.checked = true;
    box.dispatchEvent(new Event('change', { bubbles: true }));
    expect(input('start').type).toBe('date');
    expect(input('start').value).toBe('2024-02-12');
    submit();
    const event = c.getEventById('e1');
    expect(event?.allDay).toBe(true);
    expect(event?.end).toEqual(new Date(2024, 1, 13));
  });
});

describe('CALE-A13-F07 and F28 delete with confirmation and undo', () => {
  it('asks before deleting, then offers undo', () => {
    const c = make();
    const deleted = record(c, 'eventdelete');
    c.openEditor({ id: 'e1', mode: 'edit' });
    action('delete')?.click();
    expect(host.querySelector('.war-calendar__confirm')).not.toBeNull();
    expect(c.getEventById('e1')).not.toBeNull();
    action('cancel-confirm')?.click();
    expect(c.getEventById('e1')).not.toBeNull();
    action('delete')?.click();
    action('confirm')?.click();
    expect(c.getEventById('e1')).toBeNull();
    expect(deleted).toHaveLength(1);
    action('undo')?.click();
    expect(c.getEventById('e1')?.title).toBe('Standup');
  });

  it('restores through undoEdit', () => {
    const c = make();
    c.openEditor({ id: 'e1', mode: 'edit' });
    action('delete')?.click();
    action('confirm')?.click();
    expect(c.undoEdit()).toBe(true);
    expect(c.getEventById('e1')).not.toBeNull();
  });

  it('removes the toast after a while', () => {
    const c = make();
    c.openEditor({ id: 'e1', mode: 'edit' });
    action('delete')?.click();
    action('confirm')?.click();
    expect(host.querySelector('.war-calendar__toast')).not.toBeNull();
    vi.advanceTimersByTime(8001);
    expect(host.querySelector('.war-calendar__toast')).toBeNull();
  });
});

describe('CALE-A13-F08 keyboard-only create and edit', () => {
  it('opens from a focused cell, traps focus and returns it on Escape', () => {
    make();
    const cell = day('2024-02-20');
    cell.focus();
    cell.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(dialog()).not.toBeNull();
    expect(document.activeElement).toBe(input('title'));
    dialog()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(cell);
  });

  it('wraps Tab inside the dialog', () => {
    make();
    day('2024-02-20').click();
    const last = action('cancel') as HTMLElement;
    last.focus();
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    last.dispatchEvent(tab);
    expect(tab.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(dialog()?.querySelector('input'));
  });
});

describe('CALE-A13-F16 custom fields', () => {
  it('renders schema fields, enforces required and stores values in extendedProps', () => {
    const c = make({ editorFields: [{ name: 'room', label: 'Room', required: true }, { name: 'priority', label: 'Priority', type: 'select', options: ['low', 'high'] }] });
    c.openEditor({ id: 'e1', mode: 'edit' });
    submit();
    expect(host.querySelector('[role="alert"]')?.textContent).toBe('room is required.');
    input('room').value = 'B2';
    (input('priority') as unknown as HTMLSelectElement).value = 'high';
    submit();
    expect(c.getEventById('e1')?.extendedProps).toMatchObject({ room: 'B2', priority: 'high' });
  });
});

describe('CALE-A13-F17 and F18 read-only and permissions', () => {
  it('shows details without edit actions when read-only', () => {
    const c = make({ readOnly: true });
    expect(c.openEditor({ id: 'e1' })).toBe(true);
    expect(action('edit')).toBeNull();
    expect(action('delete')).toBeNull();
    expect(c.openEditor({ id: 'e1', mode: 'edit' })).toBe(false);
  });

  it('respects per-event permissions', () => {
    const c = make({
      events: [
        { id: 'locked', title: 'Locked', start: '2024-02-12T10:00', extendedProps: { editable: false } },
        { id: 'keep', title: 'Keep', start: '2024-02-13T10:00', extendedProps: { deletable: false } },
      ],
    });
    c.openEditor({ id: 'locked' });
    expect(action('edit')).toBeNull();
    expect(action('delete')).toBeNull();
    c.openEditor({ id: 'keep' });
    expect(action('edit')).not.toBeNull();
    expect(action('delete')).toBeNull();
  });
});

describe('CALE-A13-F19 cancelable before-events', () => {
  it('lets handlers cancel create, update and delete', () => {
    const c = make();
    c.on('beforeeventcreate', () => false);
    c.on('beforeeventupdate', () => false);
    c.on('beforeeventdelete', () => false);
    day('2024-02-20').click();
    input('title').value = 'X';
    submit();
    expect(c.getEvents()).toHaveLength(1);
    expect(dialog()).not.toBeNull();
    c.openEditor({ id: 'e1', mode: 'edit' });
    input('title').value = 'Changed';
    submit();
    expect(c.getEventById('e1')?.title).toBe('Standup');
    action('delete')?.click();
    action('confirm')?.click();
    expect(c.getEventById('e1')).not.toBeNull();
  });
});

describe('CALE-A13-F21 async commit with rollback', () => {
  it('rolls back an update and a create when the commit fails', async () => {
    const c = make({ eventCommit: () => Promise.reject(new Error('offline')) });
    c.openEditor({ id: 'e1', mode: 'edit' });
    input('title').value = 'Changed';
    submit();
    expect(c.getEventById('e1')?.title).toBe('Changed');
    await flush();
    expect(c.getEventById('e1')?.title).toBe('Standup');
    day('2024-02-20').click();
    input('title').value = 'New';
    submit();
    expect(c.getEvents()).toHaveLength(2);
    await flush();
    expect(c.getEvents()).toHaveLength(1);
  });

  it('keeps the change when the commit succeeds', async () => {
    const commit = vi.fn(() => Promise.resolve());
    const c = make({ eventCommit: commit });
    c.openEditor({ id: 'e1', mode: 'edit' });
    input('title').value = 'Kept';
    submit();
    await flush();
    expect(c.getEventById('e1')?.title).toBe('Kept');
    expect(commit).toHaveBeenCalledWith(expect.objectContaining({ type: 'update' }));
  });
});

describe('CALE-A13-F23 unsaved changes guard', () => {
  it('asks before discarding a changed form', () => {
    const c = make();
    c.openEditor({ id: 'e1', mode: 'edit' });
    dialog()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(dialog()).toBeNull();
    c.openEditor({ id: 'e1', mode: 'edit' });
    input('title').value = 'Edited';
    input('title').dispatchEvent(new Event('input', { bubbles: true }));
    dialog()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(dialog()).not.toBeNull();
    action('cancel-confirm')?.click();
    expect(dialog()).not.toBeNull();
    action('cancel')?.click();
    action('confirm')?.click();
    expect(dialog()).toBeNull();
    expect(c.getEventById('e1')?.title).toBe('Standup');
  });

  it('can be turned off', () => {
    const c = make({ confirmDiscard: false });
    c.openEditor({ id: 'e1', mode: 'edit' });
    input('title').value = 'Edited';
    input('title').dispatchEvent(new Event('input', { bubbles: true }));
    dialog()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(dialog()).toBeNull();
  });
});

describe('CALE-A13-F25 duplicate and F27 custom editor', () => {
  it('duplicates an event from the details view', () => {
    const c = make();
    c.openEditor({ id: 'e1' });
    action('duplicate')?.click();
    const titles = c.getEvents().map((e) => e.title);
    expect(titles).toEqual(['Standup', 'Standup (copy)']);
    expect(c.undoEdit()).toBe(true);
    expect(c.getEvents()).toHaveLength(1);
  });

  it('renders custom content and saves through the context', () => {
    const c = make({
      editorRender: (ctx) => {
        const button = document.createElement('button');
        button.textContent = 'Quick save';
        button.dataset.action = 'quick';
        button.addEventListener('click', () => ctx.save({ title: 'Custom', start: ctx.start, end: ctx.end, allDay: false }));
        return button;
      },
    });
    day('2024-02-20').click();
    expect(host.querySelector('form')).toBeNull();
    action('quick')?.click();
    expect(c.getEvents().some((e) => e.title === 'Custom')).toBe(true);
  });
});
