import { afterEach, describe, expect, it } from 'vitest';
import {
  createDesigner,
  flow,
  getElement,
  getEvents,
  handlePress,
  resolveUpdates,
} from './editing-test-setup.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

const getPosition = (element: WarWorkflowDesigner, id: string) =>
  element.value.steps.find((step) => step.id === id)?.position;

afterEach(() => document.body.replaceChildren());

describe('war-workflow-designer undo of a move', () => {
  it('moves a step, then undoes and redoes it exactly', async () => {
    const element = await createDesigner();
    const seen = getEvents(element, ['history-change']);
    await element.moveStep('a', { x: 300, y: 40 });
    const moved = JSON.stringify(element.value);
    expect(element.canUndo()).toBe(true);
    await element.undo();
    expect(element.value).toEqual(flow);
    expect(element.canRedo()).toBe(true);
    await element.redo();
    expect(JSON.stringify(element.value)).toBe(moved);
    expect(seen.map(([, detail]) => detail)).toEqual([
      { undo: 1, redo: 0 },
      { undo: 0, redo: 1 },
      { undo: 1, redo: 0 },
    ]);
  });

  it('names the move and clears the redo stack on a new edit', async () => {
    const element = await createDesigner();
    await element.moveStep('a', { x: 300, y: 40 });
    expect(element.getHistory()[0]!.label).toBe('Move node Review');
    await element.undo();
    await element.addStep('action');
    expect(element.canRedo()).toBe(false);
  });

  it('moves the selected step with Alt and an arrow', async () => {
    const element = await createDesigner();
    await element.moveStep('a', { x: 100, y: 100 });
    await element.select('a');
    handlePress(
      getElement(element, '.outline-step[data-step="a"]'),
      'ArrowRight',
      { altKey: true },
    );
    expect(getPosition(element, 'a')).toEqual({ x: 110, y: 100 });
  });

  it('does nothing on an empty stack or with history off', async () => {
    const element = await createDesigner({ history: { enabled: false } });
    const seen = getEvents(element, ['history-change', 'value-change']);
    await element.undo();
    expect(seen).toEqual([]);
    await element.moveStep('a', { x: 5, y: 5 });
    expect([element.canUndo(), element.canRedo()]).toEqual([false, false]);
    const undo = [...element.shadowRoot!.querySelectorAll('button')].find(
      (button) => button.textContent.trim() === 'Undo',
    )!;
    expect(undo.getAttribute('aria-disabled')).toBe('true');
    await element.undo();
    expect(getPosition(element, 'a')).toEqual({ x: 5, y: 5 });
  });
});

describe('war-workflow-designer copy and paste', () => {
  async function create(options: WarWorkflowDesigner['options'] = {}) {
    const element = await createDesigner(options);
    await element.moveStep('a', { x: 100, y: 100 });
    await element.moveStep('e', { x: 100, y: 200 });
    await element.select(['a', 'e']);
    return element;
  }

  it('pastes new ids with their edge, further each time', async () => {
    const element = await create();
    const seen = getEvents(element, ['copy', 'paste']);
    const before = element.getHistory().length;
    await element.copy();
    expect(element.getHistory()).toHaveLength(before);
    await element.paste();
    const first = element.getSelection();
    await element.paste();
    await resolveUpdates(element);
    const [second] = element.getSelection();
    expect(getPosition(element, first[0]!)).toEqual({ x: 124, y: 124 });
    expect(getPosition(element, second!)).toEqual({ x: 148, y: 148 });
    const ids = element.value.steps.map((step) => step.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(element.value.connections).toHaveLength(4);
    expect(seen[1]![1]).toEqual({ ids: { a: first[0], e: first[1] } });
    expect(element.getHistory()).toHaveLength(before + 2);
    const focused = element.shadowRoot!.activeElement as HTMLElement;
    expect(focused.dataset.step).toBe(second);
  });

  it('takes the offset, cascade and ids of the application', async () => {
    const element = await create({
      clipboard: {
        pasteOffset: { x: 10, y: -500 },
        cascade: false,
        idGenerator: (id) => `lane-${id}`,
      },
    });
    await element.copy();
    await element.removeSteps(['a', 'e']);
    await element.paste();
    await element.paste();
    expect(getPosition(element, 'lane-a')).toEqual({ x: 110, y: 0 });
    const [again] = element.getSelection();
    expect(again).not.toBe('lane-a');
    expect(getPosition(element, again!)).toEqual({ x: 110, y: 0 });
  });

  it('leaves the clipboard alone when nothing is selected', async () => {
    const element = await create();
    await element.copy();
    await element.clearSelection();
    await element.copy();
    await element.paste();
    expect(element.getSelection()).toHaveLength(2);
  });
});
