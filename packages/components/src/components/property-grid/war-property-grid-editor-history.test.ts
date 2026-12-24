import { afterEach, describe, expect, it, vi } from 'vitest';
import { createGrid } from './property-grid-test-utils.js';
import type { WarPropertyEditorContext } from './property-grid-types.js';

afterEach(() => {
  document.body.innerHTML = '';
});

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

describe('war-property-grid history of custom editors', () => {
  it('PROP-A08-F26 names and groups the commits of an editor', async () => {
    let context!: WarPropertyEditorContext;
    const editor = vi.fn((given: WarPropertyEditorContext) => {
      context = given;
      const node = (given.previous ?? document.createElement('b')) as Node;
      node.textContent = String(given.value);
      return node;
    });
    const grid = await createGrid({
      descriptors: { size: { editor } },
      value: { size: 1 },
    });
    const events: { labels: string[] }[] = [];
    grid.addEventListener('war-history-change', (e) =>
      events.push((e as CustomEvent<{ labels: string[] }>).detail),
    );
    await vi.waitFor(() => expect(editor).toHaveBeenCalled());
    const node = () => editor.mock.results.at(-1)!.value as Node;
    const first = node();
    const commit = async (value: number) => {
      context.commit(value);
      await grid.updateComplete;
      await tick();
    };
    context.setTransactionLabel('Grow');
    await commit(2);
    context.beginGroup('Drag');
    await commit(3);
    await commit(4);
    context.endGroup();
    await commit(4);
    expect(events.at(-1)!.labels).toEqual(['Grow', 'Drag']);
    await grid.undo();
    await grid.updateComplete;
    expect(grid.value).toEqual({ size: 2 });
    expect(node()).toBe(first);
    await vi.waitFor(() => expect(document.body.textContent).toContain('Drag'));
    await grid.redo();
    expect(grid.value).toEqual({ size: 4 });
  });

  it('PROP-A08-F26 ends the group of an editor that goes away', async () => {
    let context!: WarPropertyEditorContext;
    let reuse = true;
    const editor = (given: WarPropertyEditorContext) => {
      context = given;
      return (reuse && given.previous) || document.createElement('b');
    };
    const descriptors = { size: { editor }, other: {} };
    const grid = await createGrid({
      descriptors,
      value: { size: 1, other: 1 },
    });
    await vi.waitFor(() => expect(context).toBeDefined());
    const commit = async (value: number) => {
      context.commit(value);
      await grid.updateComplete;
      await tick();
    };
    const countSteps = async () => {
      let count = 0;
      while (await grid.undo()) count++;
      while (await grid.redo());
      await grid.updateComplete;
      return count;
    };
    const edit = async (value: number) => {
      await grid.setValue('other', value, { record: true });
      await grid.updateComplete;
    };

    // Replaced by a new node in the middle of a drag.
    context.beginGroup('Drag');
    await commit(2);
    reuse = false;
    await commit(3);
    await edit(2);
    expect(await countSteps()).toBe(2);

    // Removed from the page in the middle of a drag.
    context.beginGroup('Drag');
    await commit(4);
    grid.descriptors = { size: { hidden: true }, other: {} };
    await grid.updateComplete;
    await edit(3);
    await edit(4);
    expect(await countSteps()).toBe(5);

    // Other objects selected in the middle of a drag.
    grid.history = { keepOnReplace: true };
    grid.descriptors = descriptors;
    await grid.updateComplete;
    context.beginGroup('Drag');
    await commit(5);
    grid.value = { size: 5, other: 4 };
    await grid.updateComplete;
    await edit(6);
    await edit(7);
    expect(await countSteps()).toBe(8);
  });

  it('PROP-A08-F26 clears the steps for another object unless told not to', async () => {
    const grid = await createGrid({ value: { size: 1 } });
    await grid.setValue('size', 2, { record: true });
    grid.value = { size: 2 };
    await grid.updateComplete;
    expect(grid.canUndo).toBe(false);
    grid.history = { keepOnReplace: true };
    await grid.setValue('size', 3, { record: true });
    grid.value = { size: 3 };
    await grid.updateComplete;
    await grid.undo();
    expect(grid.value).toEqual({ size: 2 });
  });
});
