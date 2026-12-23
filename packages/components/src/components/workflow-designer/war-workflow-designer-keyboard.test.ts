import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createDesigner,
  getElement,
  handlePress,
  resolveUpdates,
} from './editing-test-setup.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

type Canvas = HTMLElement & {
  a11yArrowNavigation: string;
  a11yGetNodeLabel(node: { id: string }): string | undefined;
};

async function create(options: WarWorkflowDesigner['options'] = {}) {
  const element = await createDesigner(options);
  element.view = 'canvas';
  await vi.waitFor(() => {
    const canvas = getElement<Canvas>(element, 'war-diagram');
    expect(canvas.shadowRoot!.querySelector('[data-node-id="a"]')).not.toBe(
      null,
    );
  });
  await resolveUpdates(element);
  return element;
}

const getCanvas = (element: WarWorkflowDesigner) =>
  getElement<Canvas>(element, 'war-diagram');
const getNode = (element: WarWorkflowDesigner, id: string) =>
  getCanvas(element).shadowRoot!.querySelector<HTMLElement>(
    `[data-node-id="${id}"]`,
  )!;

async function expectFocus(element: WarWorkflowDesigner, id: string) {
  await vi.waitFor(() => expect(element.focusedId).toBe(id));
}

afterEach(() => document.body.replaceChildren());

describe('war-workflow-designer keyboard focus', () => {
  it('names each step with its type and connections', async () => {
    const element = await create();
    expect(getCanvas(element).a11yGetNodeLabel({ id: 'a' })).toBe(
      'Review, Action. From: Start. To: End',
    );
    expect(getCanvas(element).a11yArrowNavigation).toBe('spatial');
  });

  it('keeps one tab stop, and reports focus apart from selection', async () => {
    const element = await create();
    const seen: unknown[] = [];
    element.addEventListener('war-focus-change', (event) =>
      seen.push((event as CustomEvent).detail),
    );
    element.focus('a');
    await expectFocus(element, 'a');
    expect(seen).toEqual([{ focusedId: 'a', previous: null }]);
    expect(element.getSelection()).toEqual([]);
    const stops = getCanvas(element).shadowRoot!.querySelectorAll(
      '[data-node-id][tabindex="0"]',
    );
    expect(stops).toHaveLength(1);
  });

  it('follows the connections in graph order', async () => {
    const element = await create({ navigationMode: 'graph-order' });
    element.focus('a');
    await expectFocus(element, 'a');
    handlePress(getNode(element, 'a'), 'ArrowDown');
    await expectFocus(element, 'e');
    handlePress(getNode(element, 'e'), 'ArrowDown');
    handlePress(getNode(element, 'e'), 'ArrowUp');
    await expectFocus(element, 'a');
  });

  it('moves in document order with Tab, and lets Tab leave at the end', async () => {
    const element = await create({ navigationMode: 'tab-order' });
    element.focus('a');
    await expectFocus(element, 'a');
    expect(handlePress(getNode(element, 'a'), 'Tab')).toBe(false);
    await expectFocus(element, 'e');
    expect(handlePress(getNode(element, 'e'), 'Tab')).toBe(true);
  });

  it('reaches a connection with l and goes back with Escape', async () => {
    const element = await create();
    element.focus('a');
    await expectFocus(element, 'a');
    handlePress(getNode(element, 'a'), 'l');
    const button = getElement(element, '.link[data-edge="c2"] .insert');
    expect(element.shadowRoot!.activeElement).toBe(button);
    handlePress(button, 'Escape');
    await expectFocus(element, 'a');
  });

  it('gives the focus to the nearest step when the focused one goes', async () => {
    const element = await create();
    element.focus('a');
    await expectFocus(element, 'a');
    await element.deleteElements(['a']);
    await vi.waitFor(() => expect(element.focusedId).not.toBe('a'));
    await vi.waitFor(() => expect(['s', 'e']).toContain(element.focusedId));
  });

  it('takes a focus asked for before the canvas is drawn', async () => {
    const element = await createDesigner();
    element.view = 'canvas';
    element.focus('a');
    await expectFocus(element, 'a');
  });

  it('can be switched off', async () => {
    const element = await create({ keyboardNavigation: false });
    expect(getCanvas(element).a11yArrowNavigation).toBe('off');
    const button = getElement(element, '.link .insert');
    expect(button.getAttribute('tabindex')).toBe('0');
  });
});
