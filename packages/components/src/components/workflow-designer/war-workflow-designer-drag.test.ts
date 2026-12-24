import { afterEach, describe, expect, it } from 'vitest';
import {
  createDesigner,
  flow,
  getEvents,
  resolveUpdates,
} from './editing-test-setup.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

const dispatch = (
  target: EventTarget,
  type: string,
  pointerId: number,
  clientX = 0,
) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      button: 0,
      pointerId,
      clientX,
    }),
  );

/** A designer with a stand-in for the card of a step, to press on. */
async function create() {
  const element = await createDesigner();
  await element.moveStep('a', { x: 100, y: 100 });
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.place = 'a';
  element.shadowRoot!.append(card);
  return { element, card, seen: getEvents(element, ['value-change']) };
}

const getPosition = (element: WarWorkflowDesigner) =>
  element.value.steps.find((step) => step.id === 'a')!.position;

afterEach(() => document.body.replaceChildren());

describe('war-workflow-designer drag of a step', () => {
  it('follows only the pointer that started it', async () => {
    const { element, card } = await create();
    dispatch(card, 'pointerdown', 1);
    dispatch(window, 'pointermove', 1, 30);
    // A second finger presses, moves and lifts.
    dispatch(card, 'pointerdown', 2);
    dispatch(window, 'pointermove', 2, 500);
    dispatch(window, 'pointerup', 2, 500);
    dispatch(window, 'pointercancel', 2);
    expect(getPosition(element)).toEqual({ x: 100, y: 100 });
    expect(element.ui.drag?.x).toBe(30);
    dispatch(window, 'pointerup', 1, 30);
    expect(getPosition(element)).toEqual({ x: 130, y: 100 });
  });

  it.each([
    ['removed', (element: WarWorkflowDesigner) => element.remove()],
    [
      'made read-only',
      (element: WarWorkflowDesigner) => (element.readOnly = true),
    ],
  ])('drops the drag without an edit when %s', async (_, change) => {
    const { element, card, seen } = await create();
    dispatch(card, 'pointerdown', 1);
    dispatch(window, 'pointermove', 1, 30);
    change(element);
    await resolveUpdates(element);
    expect(element.ui.drag).toBeNull();
    dispatch(window, 'pointermove', 1, 60);
    dispatch(window, 'pointerup', 1, 60);
    expect(element.ui.drag).toBeNull();
    expect(seen).toEqual([]);
    expect(element.value.connections).toEqual(flow.connections);
  });
});
