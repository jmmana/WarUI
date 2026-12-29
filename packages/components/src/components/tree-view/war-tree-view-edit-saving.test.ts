import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { createTree } from './tree-view-test-kit.js';
import {
  createDelay,
  syncTree,
  getInput,
  getError,
  open,
  setEditorValue,
  emitEditorKey,
  getEventLog,
} from './tree-view-edit-test-kit.js';

describe('renaming: editors and values (TREE-A12-F16, F18)', () => {
  it('draws a template and commits through the same pipeline', async () => {
    const tree = await createTree({
      editable: true,
      editRules: { required: true },
      editorTemplate: (editor) =>
        html`<button
          @click=${() => (editor.setValue('picked'), editor.commit())}
        >
          go
        </button>`,
    });
    await syncTree(tree);
    await tree.startEditing('docs');
    await syncTree(tree);
    const button = tree.shadowRoot!.querySelector<HTMLElement>(
      '[part="editor"] button',
    )!;
    expect(tree.shadowRoot!.activeElement).toBe(button);
    button.click();
    await syncTree(tree);
    expect(tree.getItem('docs')!.label).toBe('picked');
  });

  it('falls back to the input when a template throws', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const tree = await open({
      editorTemplate: () => {
        throw new Error('broken');
      },
    });
    expect(getInput(tree)).not.toBeNull();
    vi.restoreAllMocks();
  });

  it('edits the getter value, parses and sets it', async () => {
    const tree = await open({
      labelFormatter: (item) => `${item.label} (1)`,
      editValueParser: (text) => text.toUpperCase(),
    });
    expect(getInput(tree).value).toBe('App.ts');
    expect(getInput(tree).getAttribute('aria-label')).toBe('Rename App.ts (1)');
    await setEditorValue(tree, 'new');
    await emitEditorKey(tree, 'Enter');
    expect(tree.getItem('app')!.label).toBe('NEW');
    tree.editValueSetter = () => false;
    const log = getEventLog(tree, 'edit-cancel');
    await tree.startEditing('app');
    await syncTree(tree);
    await setEditorValue(tree, 'no');
    await emitEditorKey(tree, 'Enter');
    expect(log[0]![1].cause).toBe('setter-rejected');
  });
});

describe('renaming: saving and new nodes (TREE-A12-F19 to F21)', () => {
  it('shows the name at once, rolls back on failure and retries', async () => {
    let isFailing = true;
    const tree = await open({
      onEditPersist: async () => {
        await createDelay(5);
        if (isFailing) throw new Error('Server says no');
      },
    });
    const log = getEventLog(tree, 'persist-error');
    await setEditorValue(tree, 'saved');
    await emitEditorKey(tree, 'Enter');
    expect(tree.getItem('app')!.label).toBe('saved');
    await createDelay(20);
    await syncTree(tree);
    expect(tree.getItem('app')!.label).toBe('App.ts');
    expect(tree.getNodeState('app')).toMatchObject({
      saveState: 'error',
      saveError: 'Server says no',
    });
    expect(log[0]![1]).toMatchObject({
      attemptedValue: 'saved',
      previousValue: 'App.ts',
    });
    isFailing = false;
    expect(tree.retrySave('app')).toBe(true);
    await createDelay(20);
    expect(tree.getItem('app')!.label).toBe('saved');
    expect(tree.getNodeState('app').saveState).toBe('idle');
  });

  it('keeps the second name when only the first save fails', async () => {
    let calls = 0;
    const tree = await open({
      onEditPersist: async () => {
        const call = ++calls;
        await createDelay(20);
        if (call === 1) throw new Error('no');
      },
    });
    await setEditorValue(tree, 'one');
    await emitEditorKey(tree, 'Enter');
    await tree.startEditing('app');
    await syncTree(tree);
    await setEditorValue(tree, 'two');
    await emitEditorKey(tree, 'Enter');
    await createDelay(60);
    expect(tree.getItem('app')!.label).toBe('two');
    expect(calls).toBe(2);
  });

  it('pessimistic mode writes only after the server', async () => {
    let answer!: (value: unknown) => void;
    const tree = await open({
      saveMode: 'pessimistic',
      onEditPersist: () => new Promise((resolve) => (answer = resolve)),
    });
    await setEditorValue(tree, 'slow');
    await emitEditorKey(tree, 'Enter');
    expect(getInput(tree).readOnly).toBe(true);
    expect(tree.getItem('app')!.label).toBe('App.ts');
    answer('Server name');
    await syncTree(tree);
    await syncTree(tree);
    expect(tree.getItem('app')!.label).toBe('Server name');
    expect(tree.isEditing()).toBe(false);
  });

  it('pessimistic mode keeps the editor on timeout', async () => {
    const tree = await open({
      saveMode: 'pessimistic',
      persistTimeout: 10,
      onEditPersist: () => new Promise(() => {}),
    });
    await setEditorValue(tree, 'slow');
    await emitEditorKey(tree, 'Enter');
    await createDelay(30);
    await syncTree(tree);
    expect(getInput(tree).value).toBe('slow');
    expect(getError(tree)!.textContent).toContain('It took too long.');
  });

  it('adds a node, names it, and drops it on Escape', async () => {
    const tree = await createTree({
      editable: true,
      newNodeDefaultLabel: 'New folder',
    });
    await syncTree(tree);
    const log = getEventLog(tree, 'new-node-cancel', 'edit-commit');
    const key = await tree.addNode('docs', {}, { edit: true });
    await syncTree(tree);
    expect(tree.getEditingNodeId()).toBe(key);
    expect(tree.isNewNode(key!)).toBe(true);
    expect(getInput(tree).value).toBe('New folder');
    await emitEditorKey(tree, 'Escape');
    expect(tree.getItem(key!)).toBeUndefined();
    expect(log.map(([name]) => name)).toEqual(['new-node-cancel']);
    const kept = await tree.addNode('docs', {}, { edit: true });
    await syncTree(tree);
    await emitEditorKey(tree, 'Enter');
    expect(tree.getItem(kept!)!.label).toBe('New folder');
    expect(tree.isNewNode(kept!)).toBe(false);
  });
});

describe('renaming: IME and direction (TREE-A12-F25)', () => {
  it('leaves Enter and Escape to the composition', async () => {
    const tree = await open({ editRules: { maxLength: 2 } });
    const log = getEventLog(tree, 'edit-value-change');
    const input = getInput(tree);
    input.dispatchEvent(new CompositionEvent('compositionstart'));
    await setEditorValue(tree, 'にほん');
    await emitEditorKey(tree, 'Enter');
    await emitEditorKey(tree, 'Escape');
    await emitEditorKey(tree, 'Enter', { keyCode: 229 });
    expect(tree.isEditing()).toBe(true);
    expect(log).toHaveLength(0);
    expect(getError(tree)).toBeNull();
    input.dispatchEvent(new CompositionEvent('compositionend'));
    await syncTree(tree);
    expect(log).toHaveLength(1);
    expect(getError(tree)!.dataset.code).toBe('maxLength');
  });

  it('follows dir and lang, and can refuse bidi controls', async () => {
    const tree = await createTree({
      editable: true,
      editRules: { noBidiControls: true },
      items: [{ id: 'he', label: 'שלום', lang: 'he' }],
    });
    tree.dir = 'auto';
    await syncTree(tree);
    await tree.startEditing('he');
    await syncTree(tree);
    expect(getInput(tree).getAttribute('dir')).toBe('auto');
    expect(getInput(tree).lang).toBe('he');
    await setEditorValue(tree, 'a\u202eb');
    expect(getError(tree)!.dataset.code).toBe('bidi');
  });
});

describe('renaming: announcements (TREE-A12-F26)', () => {
  const read = (level: string) =>
    document.querySelector(`[data-war-live-region="${level}"]`)!.textContent;

  it('says start and commit politely, a failed save assertively', async () => {
    const tree = await open({
      onEditPersist: () => Promise.reject(new Error('down')),
    });
    await createDelay(200);
    expect(read('polite')).toBe('Editing name of App.ts');
    await setEditorValue(tree, 'x');
    await emitEditorKey(tree, 'Enter');
    await createDelay(200);
    expect(read('assertive')).toBe('Rename failed, reverted to App.ts: down');
  });

  it('takes own templates, cuts long names and can be silent', async () => {
    const tree = await open({
      announcementMaxLength: 3,
      announcements: { commit: '{oldValue}>{newValue}' },
    });
    await setEditorValue(tree, 'abcdef');
    await emitEditorKey(tree, 'Enter');
    await createDelay(200);
    expect(read('polite')).toBe('App…>abc…');
  });
});
