import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorkflowValue } from '@warlockcode/warui-core/workflow-designer/types';
import {
  flow,
  resolveUpdates,
  createDesigner,
  getHistory,
  getElement,
  handlePress,
  getEvents,
} from './editing-test-setup.js';

afterEach(() => (document.body.innerHTML = ''));

describe('deletion', () => {
  it('deletes a selection as one entry and keeps what may not go', async () => {
    const element = await createDesigner();
    const seen = getEvents(element, ['elements-deleted']);
    element.selectedIds = ['s', 'a', 'e'];
    const result = await element.deleteSelection();
    expect(result!.skippedIds).toEqual(['s']);
    expect(element.value.steps.map((step) => step.id)).toEqual(['s']);
    expect(element.selectedIds).toEqual(['s']);
    expect(seen[0]![1]).toEqual({
      nodeIds: ['a', 'e'],
      edgeIds: ['c1', 'c2'],
    });
    await resolveUpdates(element);
    expect(getElement(element, '.notice').textContent).toContain('Start');
    expect(getHistory(element).depth.undo).toBe(1);
    await element.undo();
    expect(element.value).toEqual(flow);
  });

  it('does nothing while a label is edited', async () => {
    const element = await createDesigner({ labelEditing: { enabled: true } });
    element.selectedIds = ['a'];
    await element.startLabelEdit('a');
    await resolveUpdates(element);
    handlePress(getElement(element, '.label-field'), 'Delete');
    expect(element.value).toBe(flow);
  });

  it('blocks, or takes the policy of one call', async () => {
    const element = await createDesigner({ danglingEdgePolicy: 'block' });
    const seen = getEvents(element, ['before-node-delete', 'edges-bridged']);
    await element.deleteElements(['a']);
    expect(element.value).toBe(flow);
    expect(seen[0]![1]).toMatchObject({ blocked: 'connected' });
    await element.deleteElements(['a'], { policy: 'bridge' });
    expect(element.value.connections).toMatchObject([{ from: 's', to: 'e' }]);
    expect(seen.map(([name]) => name)).toContain('edges-bridged');
    expect(getHistory(element).depth.undo).toBe(1);
  });

  it('flags detached connections and can be cancelled', async () => {
    const element = await createDesigner({ danglingEdgePolicy: 'detach' });
    const cancel = (event: Event) => event.preventDefault();
    element.addEventListener('war-before-node-delete', cancel);
    await element.deleteElements(['a']);
    expect(element.value).toBe(flow);
    element.removeEventListener('war-before-node-delete', cancel);
    await element.deleteElements(['a']);
    const problems = await element.validate();
    expect(problems.filter((p) => p.code === 'invalidConnection')).toHaveLength(
      2,
    );
    await resolveUpdates(element);
    expect(element.shadowRoot!.textContent).toContain('Missing step');
  });
});

describe('cut', () => {
  it('fills the clipboard as copy does, in one entry', async () => {
    const element = await createDesigner();
    const seen = getEvents(element, ['cut']);
    element.selectedIds = ['s', 'a'];
    await element.cut();
    expect(getHistory(element).depth.undo).toBe(1);
    expect(element.value.steps.map((step) => step.id)).toEqual(['s', 'e']);
    expect(seen).toEqual([['cut', { ids: ['a'] }]]);
    await element.undo();
    await element.paste();
    expect(element.value.steps).toHaveLength(5);
  });

  it('follows the keys of the application', async () => {
    const element = await createDesigner({
      keyboardShortcuts: { cut: 'mod+k' },
    });
    element.selectedIds = ['a'];
    await resolveUpdates(element);
    const step = getElement(element, '[data-step="a"]');
    handlePress(step, 'x', { ctrlKey: true });
    expect(element.value).toBe(flow);
    handlePress(step, 'k', { ctrlKey: true });
    await resolveUpdates(element);
    expect(element.value.steps).toHaveLength(2);
  });
});

describe('bridge prompt', () => {
  const many: WorkflowValue = {
    steps: ['a', 'b', 'x', 'y'].map((id) => ({ id, type: 'action' })),
    connections: [
      { id: '1', from: 'a', to: 'x' },
      { id: '2', from: 'b', to: 'x' },
      { id: '3', from: 'x', to: 'y' },
    ],
  };
  const ask = async () => {
    const element = await createDesigner({
      danglingEdgePolicy: 'bridge',
      bridgeStrategy: 'prompt',
    });
    element.value = many;
    const done = element.deleteElements(['x']);
    await vi.waitFor(() =>
      expect(element.shadowRoot!.querySelector('dialog')).not.toBeNull(),
    );
    return {
      element,
      done,
      dialog: getElement<HTMLDialogElement>(element, 'dialog'),
    };
  };

  it('adds only the connections left ticked', async () => {
    const { element, done, dialog } = await ask();
    const boxes = dialog.querySelectorAll('input');
    expect(boxes).toHaveLength(2);
    boxes[1]!.checked = false;
    dialog.close('delete');
    await done;
    expect(element.value.connections.map((c) => [c.from, c.to])).toEqual([
      ['a', 'y'],
    ]);
    expect(element.shadowRoot!.querySelector('dialog')).toBeNull();
  });

  it('deletes nothing when cancelled', async () => {
    const { element, done, dialog } = await ask();
    dialog.close('cancel');
    await done;
    expect(element.value).toBe(many);
  });
});
