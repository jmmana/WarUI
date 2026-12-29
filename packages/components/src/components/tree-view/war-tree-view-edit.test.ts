import { describe, expect, it } from 'vitest';
import {
  createTree,
  emitKey,
  focus,
  getFocused,
  getRow,
} from './tree-view-test-kit.js';
import {
  syncTree,
  getInput,
  open,
  setEditorValue,
  emitEditorKey,
  getEventLog,
  LIFECYCLE,
} from './tree-view-edit-test-kit.js';
import type { WarTreeEditStartDetail } from './tree-view-edit-types.js';

describe('renaming: triggers and lifecycle (TREE-A12-F01 to F04, F09)', () => {
  it('F2 opens an input with the name, Enter writes it once', async () => {
    const tree = await createTree({
      editable: true,
      defaultExpandedKeys: ['src'],
    });
    await syncTree(tree);
    const log = getEventLog(tree, ...LIFECYCLE);
    await focus(tree, 'app');
    await emitKey(tree, 'F2');
    await syncTree(tree);
    await syncTree(tree);
    const input = getInput(tree);
    expect(input.value).toBe('App.ts');
    expect(input.getAttribute('aria-label')).toBe('Rename App.ts');
    expect(tree.shadowRoot!.activeElement).toBe(input);
    expect([input.selectionStart, input.selectionEnd]).toEqual([0, 6]);
    await setEditorValue(tree, 'Main.ts');
    await emitEditorKey(tree, 'Enter');
    expect(tree.getItem('app')!.label).toBe('Main.ts');
    expect(getFocused(tree)).toBe('app');
    expect(log.map(([name]) => name)).toEqual([
      'edit-start',
      'edit-value-change',
      'edit-commit',
      'edit-end',
    ]);
    expect(log.at(-1)![1]).toMatchObject({ reason: 'enter', trigger: 'f2' });
  });

  it('F2 does nothing when not editable', async () => {
    const tree = await createTree({ defaultExpandedKeys: ['src'] });
    await focus(tree, 'app');
    await emitKey(tree, 'F2');
    await syncTree(tree);
    expect(getInput(tree)).toBeNull();
    expect(await tree.startEditing('app')).toBe(false);
  });

  it('Escape restores the name; an unchanged name commits nothing', async () => {
    const tree = await open();
    const log = getEventLog(tree, 'edit-commit', 'edit-cancel', 'edit-end');
    await setEditorValue(tree, 'other');
    await emitEditorKey(tree, 'Escape');
    expect(tree.getItem('app')!.label).toBe('App.ts');
    await tree.startEditing('app');
    await syncTree(tree);
    await emitEditorKey(tree, 'Enter');
    expect(log.map(([name]) => name)).toEqual([
      'edit-cancel',
      'edit-end',
      'edit-end',
    ]);
  });

  it('double click follows doubleClickAction', async () => {
    const tree = await createTree({
      editable: true,
      editTriggers: ['f2', 'dblclick'],
      doubleClickAction: 'edit-leaves-only',
      defaultExpandedKeys: ['src'],
    });
    await syncTree(tree);
    const emit = async (key: string) => {
      getRow(tree, key)
        .querySelector('[part~="label"]')!
        .dispatchEvent(
          new MouseEvent('dblclick', { bubbles: true, composed: true }),
        );
      await syncTree(tree);
      await syncTree(tree);
    };
    await emit('src');
    expect(tree.isEditing()).toBe(false);
    expect(tree.getExpandedKeys()).not.toContain('src');
    tree.expand('src');
    await syncTree(tree);
    await emit('app');
    expect(tree.getEditingNodeId()).toBe('app');
  });

  it('the API reveals the node, is vetoed and reports it', async () => {
    const tree = await createTree({ editable: true });
    await syncTree(tree);
    expect(await tree.startEditing('nope')).toBe(false);
    expect(await tree.startEditing('guide')).toBe(true);
    expect(tree.getExpandedKeys()).toContain('docs');
    expect(tree.isEditing('guide')).toBe(true);
    await tree.stopEditing({ cancel: true });
    await tree.stopEditing();
    const log = getEventLog(tree, 'edit-refused');
    tree.addEventListener('war-edit-start', (event) => event.preventDefault());
    expect(await tree.startEditing('guide')).toBe(false);
    expect(log).toHaveLength(1);
  });

  it('a start handler may change the first value', async () => {
    const tree = await createTree({ editable: true });
    await syncTree(tree);
    tree.addEventListener('war-edit-start', (event) =>
      (event as CustomEvent<WarTreeEditStartDetail>).detail.setInitialValue(
        'GUIDE',
      ),
    );
    await tree.startEditing('guide');
    await syncTree(tree);
    expect(getInput(tree).value).toBe('GUIDE');
    expect(tree.getItem('guide')!.label).toBe('Guide');
  });

  it('Tab commits and opens the next editable node', async () => {
    const tree = await open({ tabAction: 'commit-and-edit-next' });
    await setEditorValue(tree, 'a.ts');
    await emitEditorKey(tree, 'Tab');
    await syncTree(tree);
    expect(tree.getItem('app')!.label).toBe('a.ts');
    expect(tree.getEditingNodeId()).toBe('arbol');
  });

  it('blur follows blurAction and leaves the focus alone', async () => {
    const tree = await open({ blurAction: 'cancel' });
    const outside = document.body.appendChild(document.createElement('input'));
    const log = getEventLog(tree, 'edit-end');
    outside.focus();
    await syncTree(tree);
    await syncTree(tree);
    expect(log[0]![1].reason).toBe('blur');
    expect(document.activeElement).toBe(outside);
  });
});

describe('renaming: rules and focus (TREE-A12-F06 to F08)', () => {
  it('basename selects up to the last dot', async () => {
    const tree = await open({ editSelection: 'basename' });
    expect([
      getInput(tree).selectionStart,
      getInput(tree).selectionEnd,
    ]).toEqual([0, 3]);
  });

  it('read-only nodes refuse with a reason and are marked', async () => {
    const tree = await createTree({
      editable: true,
      defaultExpandedKeys: ['src'],
      isNodeEditable: (item) =>
        item.id === 'app' ? { editable: false, reason: 'System' } : true,
    });
    await syncTree(tree);
    const log = getEventLog(tree, 'edit-refused');
    expect(await tree.startEditing('app')).toBe(false);
    expect(log[0]![1]).toMatchObject({ reason: 'System', trigger: 'api' });
    expect(getRow(tree, 'app').getAttribute('aria-readonly')).toBe('true');
    expect(getRow(tree, 'arbol').hasAttribute('aria-readonly')).toBe(false);
  });

  it('a node removed while edited ends as external', async () => {
    const tree = await open();
    const log = getEventLog(tree, 'edit-end');
    tree.items = [{ id: 'docs', label: 'docs' }];
    await syncTree(tree);
    await syncTree(tree);
    expect(log[0]![1].reason).toBe('external');
    expect(tree.isEditing()).toBe(false);
  });
});
