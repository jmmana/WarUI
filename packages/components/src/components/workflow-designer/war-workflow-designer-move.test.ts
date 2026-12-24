import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createDesigner,
  getElement,
  getEvents,
  handlePress,
  resolveUpdates,
} from './editing-test-setup.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

const getPosition = (element: WarWorkflowDesigner, id: string) =>
  element.value.steps.find((step) => step.id === id)!.position!;

const dispatch = (target: EventTarget, type: string, clientX = 0) =>
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      button: 0,
      pointerId: 1,
      clientX,
    }),
  );

async function create(options: WarWorkflowDesigner['options'] = {}) {
  const element = await createDesigner(options);
  await element.moveStep('a', { x: 100, y: 100 });
  await element.moveStep('e', { x: 100, y: 200 });
  await element.select('a');
  return element;
}

/** A stand-in for the card of a step, to press on. */
function createCard(element: WarWorkflowDesigner, id: string) {
  const card = document.createElement('div');
  card.className = 'card';
  card.dataset.place = id;
  element.shadowRoot!.append(card);
  return card;
}

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('war-workflow-designer move of the selection', () => {
  it('selects the dragged step first and reports the move', async () => {
    const element = await create();
    const seen = getEvents(element, ['move-start', 'move-end']);
    const card = createCard(element, 'e');
    dispatch(card, 'pointerdown');
    dispatch(window, 'pointermove', 3);
    expect(seen).toEqual([]);
    dispatch(window, 'pointermove', 40);
    dispatch(window, 'pointerup', 40);
    expect(element.getSelection()).toEqual(['e']);
    expect(seen.map(([name]) => name)).toEqual(['move-start', 'move-end']);
    expect(seen[1]![1]).toEqual({
      delta: { x: 40, y: 0 },
      positions: { e: { x: 140, y: 200 } },
    });
  });

  it('moves the selection together, as one entry, except what is locked', async () => {
    const element = await create();
    await element.select(['a', 'e']);
    const before = element.getHistory().length;
    await element.moveSelection({ x: 10, y: 5 });
    expect(getPosition(element, 'e')).toEqual({ x: 110, y: 205 });
    expect(element.getHistory()).toHaveLength(before + 1);
    element.value = {
      ...element.value,
      steps: element.value.steps.map((step) =>
        step.id === 'a' ? { ...step, locked: true } : step,
      ),
    };
    await element.nudge('right');
    expect(getPosition(element, 'a')).toEqual({ x: 110, y: 105 });
    expect(getPosition(element, 'e')).toEqual({ x: 111, y: 205 });
  });

  it('does not drag when draggable is off', async () => {
    const element = await create({ draggable: false });
    const card = createCard(element, 'a');
    dispatch(card, 'pointerdown');
    dispatch(window, 'pointermove', 40);
    dispatch(window, 'pointerup', 40);
    expect(getPosition(element, 'a')).toEqual({ x: 100, y: 100 });
  });

  it('nudges by the steps and joins quick presses into one entry', async () => {
    const element = await create({ nudgeStep: 2, nudgeStepLarge: 25 });
    vi.useFakeTimers();
    vi.setSystemTime(10_000);
    const before = element.getHistory().length;
    const step = getElement(element, '.outline-step[data-step="a"]');
    handlePress(step, 'ArrowRight', { altKey: true });
    handlePress(step, 'ArrowDown', { altKey: true, shiftKey: true });
    expect(getPosition(element, 'a')).toEqual({ x: 102, y: 125 });
    expect(element.getHistory()).toHaveLength(before + 1);
    vi.setSystemTime(11_000);
    await element.nudge('left');
    expect(element.getHistory()).toHaveLength(before + 2);
    await element.undo();
    await element.undo();
    expect(getPosition(element, 'a')).toEqual({ x: 100, y: 100 });
  });

  it('goes to the next grid line', async () => {
    const element = await create({ nudgeUsesGrid: true, gridSize: 30 });
    await element.nudge('right');
    await element.nudge('up');
    await resolveUpdates(element);
    expect(getPosition(element, 'a')).toEqual({ x: 120, y: 90 });
  });
});
