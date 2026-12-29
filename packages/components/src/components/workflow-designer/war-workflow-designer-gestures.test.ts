import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createDesigner,
  getEvents,
  handlePress,
} from './editing-test-setup.js';

afterEach(() => document.body.replaceChildren());

type Designer = Awaited<ReturnType<typeof createDesigner>>;

/** A pointer event of pointer 1, `clientX` pixels to the right. */
const send = (target: EventTarget, type: string, clientX = 0) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      cancelable: true,
      button: 0,
      pointerId: 1,
      clientX,
    }),
  );

/** The east handle of a card standing for step `a`. */
function createHandle(designer: Designer): HTMLElement {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.place = 'a';
  const handle = document.createElement('button');
  handle.dataset.handle = 'e';
  card.append(handle);
  designer.shadowRoot!.append(card);
  return handle;
}

const NAMES = [
  'resize-start',
  'resize-end',
  'move-start',
  'manipulation-cancel',
];

async function createResizable() {
  const designer = await createDesigner({ resizable: true });
  return {
    designer,
    handle: createHandle(designer),
    events: getEvents(designer, NAMES),
  };
}

describe('war-workflow-designer pointer gestures', () => {
  it('sends nothing for a click or a tremble on a handle', async () => {
    const { designer, handle, events } = await createResizable();
    for (const x of [0, 1]) {
      send(handle, 'pointerdown');
      send(window, 'pointermove', x);
      send(window, 'pointerup', x);
    }
    expect(events).toEqual([]);
    expect(designer.getHistory()).toHaveLength(0);
  });

  it('ends a resize brought back to its start with no edit', async () => {
    const { designer, handle, events } = await createResizable();
    send(handle, 'pointerdown');
    send(window, 'pointermove', 40);
    send(window, 'pointermove', 0);
    send(window, 'pointerup', 0);
    expect(events.map(([name]) => name)).toEqual([
      'resize-start',
      'resize-end',
    ]);
    expect(designer.getHistory()).toHaveLength(0);
  });

  it.each(['pointercancel', 'blur'])(
    'says that %s dropped a resize',
    async (type) => {
      const { designer, handle, events } = await createResizable();
      send(handle, 'pointerdown');
      send(window, 'pointermove', 40);
      send(window, type);
      send(window, 'pointerup', 40);
      expect(events.at(-1)).toMatchObject([
        'manipulation-cancel',
        { kind: 'resize', reason: 'external' },
      ]);
      expect(designer.getHistory()).toHaveLength(0);
    },
  );

  it('says that pointercancel dropped a move', async () => {
    const { handle, events } = await createResizable();
    send(handle.parentElement!, 'pointerdown');
    send(window, 'pointermove', 40);
    send(window, 'pointercancel');
    expect(events.at(-1)).toMatchObject([
      'manipulation-cancel',
      { kind: 'move', reason: 'external' },
    ]);
  });

  it.each([0, 40])(
    'drops a resize when removed, after %i pixels',
    async (x) => {
      const { designer, handle } = await createResizable();
      const before = designer.value;
      send(handle, 'pointerdown');
      send(window, 'pointermove', x);
      designer.remove();
      send(window, 'pointermove', 60);
      send(window, 'pointerup', 60);
      expect(designer.value).toBe(before);
    },
  );

  it('drops a connection gesture when removed', async () => {
    const designer = await createDesigner({ edgeEditable: true });
    const before = designer.value;
    // The handles are placed on the drawn canvas.
    designer.view = 'canvas';
    await vi.waitFor(() =>
      expect(designer.shadowRoot!.querySelector('war-diagram')).not.toBeNull(),
    );
    await designer.updateComplete;
    await designer.select(before.connections[0]!.id);
    const bend = document.createElement('button');
    bend.dataset.bend = 'mid:0';
    designer.shadowRoot!.append(bend);
    const events = getEvents(designer, NAMES);
    send(bend, 'pointerdown');
    send(window, 'pointermove', 40);
    designer.remove();
    expect(events.at(-1)).toMatchObject([
      'manipulation-cancel',
      { kind: 'waypoint', reason: 'external' },
    ]);
  });

  it('says the name of the step an end was sent to', async () => {
    const designer = await createDesigner({ reconnectable: true });
    await designer.select(designer.value.connections[0]!.id);
    const end = document.createElement('button');
    end.dataset.bend = 'end:to';
    designer.shadowRoot!.querySelector('.main')!.append(end);
    handlePress(end, 'ArrowRight');
    // Step `e` has no label, so its type names it.
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain('Connected to End'),
    );
  });
});
