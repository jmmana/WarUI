import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createDesigner,
  getElement,
  getEvents,
  handlePress,
  resolveUpdates,
} from './editing-test-setup.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

const step = (element: WarWorkflowDesigner, id: string) =>
  getElement(element, `.outline-step[data-step="${id}"]`);

/** Clicks a step, maybe with a modifier key, and waits for the lazy code. */
async function click(
  element: WarWorkflowDesigner,
  id: string,
  keys: MouseEventInit = {},
) {
  step(element, id).dispatchEvent(
    new MouseEvent('click', { bubbles: true, composed: true, ...keys }),
  );
  await element.getSelector();
  await resolveUpdates(element);
}

async function create(options: WarWorkflowDesigner['options'] = {}) {
  const element = await createDesigner(options);
  await element.getSelector();
  return { element, seen: getEvents(element, ['selection-change']) };
}

const getStatus = (element: WarWorkflowDesigner) =>
  getElement(element, '.selection-status').textContent.trim();

afterEach(() => document.body.replaceChildren());

describe('war-workflow-designer selection', () => {
  it('selects only the clicked step and reports the change once', async () => {
    const { element, seen } = await create();
    await click(element, 'a');
    await click(element, 'a');
    await click(element, 'e');
    expect(element.getSelection()).toEqual(['e']);
    expect(seen.map(([, detail]) => detail)).toEqual([
      { added: ['a'], removed: [], current: ['a'], source: 'user' },
      { added: ['e'], removed: ['a'], current: ['e'], source: 'user' },
    ]);
    expect(getStatus(element)).toContain('selected');
  });

  it('selects nothing when selectable is off', async () => {
    const { element, seen } = await create({ selectable: false });
    await click(element, 'a');
    expect([element.getSelection(), seen]).toEqual([[], []]);
  });

  it('adds with Shift and toggles with Control or Command', async () => {
    const { element } = await create({ platform: 'pc' });
    await click(element, 'a');
    await click(element, 'e', { shiftKey: true });
    await click(element, 's', { ctrlKey: true });
    expect(element.getSelection()).toEqual(['a', 'e', 's']);
    await click(element, 'e', { ctrlKey: true });
    expect(element.getSelection()).toEqual(['a', 's']);
    element.options = { platform: 'mac' };
    await click(element, 'e', { ctrlKey: true });
    expect(element.getSelection()).toEqual(['a', 's']);
    await click(element, 'e', { metaKey: true });
    expect(element.isSelected('e')).toBe(true);
  });

  it('honors modifierMap, and multiSelect off keeps one', async () => {
    const { element } = await create({
      platform: 'pc',
      modifierMap: { shift: 'toggle' },
    });
    await click(element, 'a', { shiftKey: true });
    await click(element, 'a', { shiftKey: true });
    expect(element.getSelection()).toEqual([]);
    element.options = { multiSelect: false };
    await click(element, 'a');
    await click(element, 'e', { shiftKey: true });
    await element.addToSelection(['s', 'a']);
    expect(element.getSelection()).toHaveLength(1);
  });

  it('toggles with Space and adds with Shift+Space', async () => {
    const { element } = await create();
    await click(element, 'a');
    handlePress(step(element, 'e'), ' ', { shiftKey: true });
    expect(element.getSelection()).toEqual(['a', 'e']);
    handlePress(step(element, 'a'), ' ');
    expect(element.getSelection()).toEqual(['e']);
  });

  it('selects by id, ignores unknown ones and drops deleted ones', async () => {
    const { element, seen } = await create();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    await element.select(['a', 'nothing', 'c1']);
    await element.select('e', { append: true, focus: true });
    expect(element.getSelection()).toEqual(['a', 'e', 'c1']);
    expect(warn).toHaveBeenCalledOnce();
    expect(element.shadowRoot!.activeElement).toBe(step(element, 'e'));
    await element.removeSteps(['a']);
    await resolveUpdates(element);
    expect(element.getSelection()).toEqual(['e']);
    expect(seen.at(-1)![1]).toMatchObject({ current: ['e'], source: 'api' });
    await element.deselect('e');
    expect(element.getSelection()).toEqual([]);
    warn.mockRestore();
  });

  it('only asks when the selection is controlled', async () => {
    const element = await createDesigner();
    element.selection = ['a'];
    await element.getSelector();
    await resolveUpdates(element);
    const seen = getEvents(element, ['selection-change']);
    await click(element, 'e');
    expect(element.getSelection()).toEqual(['a']);
    expect(seen[0]![1]).toMatchObject({ current: ['e'], source: 'user' });
    element.selection = ['e'];
    await resolveUpdates(element);
    expect(element.getSelection()).toEqual(['e']);
    expect(seen).toHaveLength(1);
  });

  it('selects all, inverts and clears with keys, buttons and methods', async () => {
    const { element, seen } = await create();
    await resolveUpdates(element);
    await element.invertSelection();
    expect(element.getSelection()).toEqual(['s', 'a', 'e', 'c1', 'c2']);
    handlePress(step(element, 'a'), 'Escape');
    handlePress(step(element, 'a'), 'a', { metaKey: true });
    expect(element.getSelection()).toHaveLength(5);
    expect(seen).toHaveLength(3);
    await element.select(['a']);
    await element.invertSelection();
    expect(element.getSelection()).toEqual(['s', 'e', 'c1', 'c2']);
    element.options = { selectAllScope: 'nodes-only' };
    await element.selectAll();
    expect(element.getSelection()).toEqual(['s', 'a', 'e']);
    expect(getStatus(element)).toBe('3 selected');
    await element.clearSelection();
    const search = element.shadowRoot!.querySelector('.palette input')!;
    handlePress(search, 'a', { ctrlKey: true });
    expect(element.getSelection()).toEqual([]);
  });
});
