import { html } from 'lit';
import { describe, expect, it, vi } from 'vitest';
import { getRow } from './tree-view-test-kit.js';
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

describe('renaming: validation (TREE-A12-F10 to F15)', () => {
  it('an invalid name is shown, described and not written', async () => {
    const tree = await open({
      validate: (value) => (value.includes('/') ? 'No slash' : null),
    });
    const log = getEventLog(tree, 'validation-change');
    await setEditorValue(tree, 'a/');
    await setEditorValue(tree, 'a/b');
    await emitEditorKey(tree, 'Enter');
    const input = getInput(tree);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(getError(tree)!.id);
    expect(getError(tree)!.textContent).toContain('No slash');
    expect(tree.getItem('app')!.label).toBe('App.ts');
    expect(log).toHaveLength(1);
    await emitEditorKey(tree, 'Escape');
    expect(tree.isEditing()).toBe(false);
  });

  it('runs the rules in order after normalizing, counting graphemes', async () => {
    const tree = await open({
      editNormalize: ['trim', 'collapse-spaces'],
      editRules: { required: true, maxLength: 3, forbiddenChars: '<' },
    });
    await setEditorValue(tree, '   ');
    await emitEditorKey(tree, 'Enter');
    expect(getError(tree)!.dataset.code).toBe('required');
    await setEditorValue(tree, 'abc<');
    expect(getError(tree)!.dataset.code).toBe('maxLength');
    await setEditorValue(tree, '👨‍👩‍👧ab');
    expect(getError(tree)).toBeNull();
    await emitEditorKey(tree, 'Enter');
    expect(tree.getItem('app')!.label).toBe('👨‍👩‍👧ab');
  });

  it('refuses the name of a sibling with the chosen comparison', async () => {
    const tree = await open({
      editRules: {
        uniqueAmongSiblings: true,
        uniqueCompare: 'locale-insensitive',
      },
    });
    await setEditorValue(tree, 'arbol.ts');
    expect(getError(tree)!.textContent).toContain('Árbol.ts already exists');
    await setEditorValue(tree, 'app.ts');
    expect(getError(tree)).toBeNull();
  });

  it('applies only the latest asynchronous check', async () => {
    const signals: AbortSignal[] = [];
    const tree = await open({
      asyncValidateDebounce: 0,
      validateAsync: async (value, _item, { signal }) => {
        signals.push(signal);
        await createDelay(value === 'admin' ? 30 : 5);
        return value === 'admin' ? 'Taken' : null;
      },
    });
    await setEditorValue(tree, 'admin');
    await createDelay(1);
    await setEditorValue(tree, 'fine');
    await createDelay(50);
    await syncTree(tree);
    expect(signals[0]!.aborted).toBe(true);
    expect(getError(tree)).toBeNull();
    await setEditorValue(tree, 'admin');
    await emitEditorKey(tree, 'Enter');
    await createDelay(50);
    await syncTree(tree);
    expect(getError(tree)!.textContent).toContain('Taken');
    expect(tree.getItem('app')!.label).toBe('App.ts');
  });

  it('one Enter commits once after a pending check', async () => {
    const tree = await open({
      validateAsync: async () => {
        await createDelay(10);
        return null;
      },
    });
    const log = getEventLog(tree, 'edit-commit');
    await setEditorValue(tree, 'b.ts');
    await emitEditorKey(tree, 'Enter');
    await emitEditorKey(tree, 'Enter');
    await vi.waitFor(() => expect(log).toHaveLength(1));
    await createDelay(30);
    expect(log).toHaveLength(1);
    expect(tree.getItem('app')!.label).toBe('b.ts');
  });

  it('a failed check offers a retry; a timeout is an error', async () => {
    const tree = await open({
      asyncValidateDebounce: 0,
      asyncValidateTimeout: 10,
      validateAsync: (value) =>
        value === 'slow' ? new Promise(() => {}) : Promise.reject(new Error()),
    });
    await setEditorValue(tree, 'x');
    await createDelay(5);
    await syncTree(tree);
    expect(getError(tree)!.dataset.code).toBe('unavailable');
    expect(
      tree.shadowRoot!.querySelector('[part="editor-retry"]'),
    ).not.toBeNull();
    await setEditorValue(tree, 'slow');
    await createDelay(30);
    await syncTree(tree);
    expect(getError(tree)!.dataset.code).toBe('timeout');
  });

  it('shows the error as chosen, with own texts', async () => {
    const tree = await open({
      errorDisplay: 'custom',
      errorTemplate: ({ code, value }) => html`<b>${code}:${value}</b>`,
      editRules: { required: true },
      messages: { required: 'Name it' },
    });
    await setEditorValue(tree, '');
    expect(getError(tree)!.querySelector('b')!.textContent).toBe('required:');
    tree.errorDisplay = 'none';
    await syncTree(tree);
    expect(getError(tree)!.textContent).toContain('Name it');
    expect(getError(tree)!.classList.contains('none')).toBe(true);
  });

  it('invalidCommitAction reverts or commits with a flag', async () => {
    const rules = { editRules: { minLength: 3 } };
    const tree = await open({ ...rules, invalidCommitAction: 'revert' });
    const log = getEventLog(tree, 'edit-cancel');
    await setEditorValue(tree, 'a');
    await emitEditorKey(tree, 'Enter');
    expect(log[0]![1].cause).toBe('invalid');
    tree.invalidCommitAction = 'allow-flagged';
    await tree.startEditing('app');
    await syncTree(tree);
    await setEditorValue(tree, 'b');
    await emitEditorKey(tree, 'Enter');
    expect(tree.getItem('app')!.label).toBe('b');
    expect(tree.getNodeState('app').invalid?.code).toBe('minLength');
    expect(getRow(tree, 'app').hasAttribute('aria-describedby')).toBe(true);
  });

  it('blocks on Enter and reverts on blur', async () => {
    const tree = await open({ editRules: { minLength: 3 } });
    const log = getEventLog(tree, 'edit-end');
    await setEditorValue(tree, 'a');
    document.body.appendChild(document.createElement('input')).focus();
    await syncTree(tree);
    await syncTree(tree);
    expect(log[0]![1].reason).toBe('blur-invalid');
    expect(tree.getItem('app')!.label).toBe('App.ts');
  });
});
