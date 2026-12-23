import { afterEach, describe, expect, it } from 'vitest';
import {
  createDesigner,
  getElement,
  getEvents,
  handlePress,
  resolveUpdates,
} from './editing-test-setup.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

const flow: WarWorkflowDesigner['value'] = {
  steps: [
    { id: 's', type: 'start' },
    { id: 'group', type: 'action', collapsed: true },
    { id: 'in1', type: 'action', parent: 'group' },
    { id: 'in2', type: 'action', parent: 'group' },
    { id: 'e', type: 'end', selectable: false },
  ],
  connections: [
    { id: 'c1', from: 's', to: 'group' },
    { id: 'c2', from: 'group', to: 'e' },
    { id: 'inner', from: 'in1', to: 'in2' },
  ],
};

async function create(options: WarWorkflowDesigner['options'] = {}) {
  const element = await createDesigner(options);
  element.value = flow;
  await element.getSelector();
  await resolveUpdates(element);
  return element;
}

afterEach(() => document.body.replaceChildren());

describe('war-workflow-designer select all scope', () => {
  it('leaves out collapsed children and unselectable steps', async () => {
    const element = await create();
    await element.selectAll();
    expect(element.getSelection()).toEqual(['s', 'group', 'c1', 'c2']);
    expect(element.shadowRoot!.querySelector('[data-step="in1"]')).toBeNull();
  });

  it('takes the contents of the selected container', async () => {
    const element = await create({ selectAllScope: 'container' });
    await element.selectAll();
    expect(element.getSelection()).toEqual(['s', 'group', 'c1', 'c2']);
    await element.select('group');
    await element.selectAll();
    expect(element.getSelection()).toEqual(['in1', 'in2', 'inner']);
    await element.deselect(['in1', 'inner']);
    await element.invertSelection();
    expect(element.getSelection()).toEqual(['in1', 'inner']);
  });

  it('keeps connections out with nodes-only, one event per command', async () => {
    const element = await create({ selectAllScope: 'nodes-only' });
    const seen = getEvents(element, ['selection-change']);
    await element.invertSelection();
    expect(element.getSelection()).toEqual(['s', 'group']);
    handlePress(getElement(element, '.outline-step'), 'Escape');
    expect(element.getSelection()).toEqual([]);
    expect(seen).toHaveLength(2);
  });

  it('reports no problem for what a step contains', async () => {
    const element = await create();
    const problems = await element.validate();
    const inside = problems.filter((problem) =>
      problem.stepId?.startsWith('in'),
    );
    expect(inside).toEqual([]);
  });

  it('deletes and pastes a step with what it contains', async () => {
    const element = await create();
    await element.select('group');
    await element.copy();
    await element.paste();
    const [copy] = element.getSelection();
    const inside = element.value.steps.filter((step) => step.parent === copy);
    expect(inside).toHaveLength(2);
    await element.removeSteps(['group']);
    const ids = element.value.steps.map((step) => step.id);
    expect(ids).not.toContain('in1');
    expect(ids).toContain(copy);
  });

  it('does nothing in an empty flow', async () => {
    const element = await create();
    element.value = { steps: [], connections: [] };
    await resolveUpdates(element);
    const seen = getEvents(element, ['selection-change']);
    await element.selectAll();
    await element.invertSelection();
    await element.clearSelection();
    expect(seen).toEqual([]);
  });
});
