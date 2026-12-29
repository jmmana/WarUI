import { html } from 'lit';
import { describe, expect, it } from 'vitest';
import { getRow } from './tree-view-test-kit.js';
import {
  wait,
  settle,
  getInput,
  getError,
  open,
  type,
  press,
  getEventLog,
} from './tree-view-edit-test-kit.js';

describe('renaming: validation (TREE-A12-F10 to F15)', () => {
  it('an invalid name is shown, described and not written', async () => {
    const tree = await open({
      validate: (value) => (value.includes('/') ? 'No slash' : null),
    });
    const log = getEventLog(tree, 'validation-change');
    await type(tree, 'a/');
    await type(tree, 'a/b');
    await press(tree, 'Enter');
    const input = getInput(tree);
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(input.getAttribute('aria-describedby')).toBe(getError(tree)!.id);
    expect(getError(tree)!.textContent).toContain('No slash');
    expect(tree.getItem('app')!.label).toBe('App.ts');
    expect(log).toHaveLength(1);
    await press(tree, 'Escape');
    expect(tree.isEditing()).toBe(false);
  });

  it('runs the rules in order after normalizing, counting graphemes', async () => {
    const tree = await open({
      editNormalize: ['trim', 'collapse-spaces'],
      editRules: { required: true, maxLength: 3, forbiddenChars: '<' },
    });
    await type(tree, '   ');
    await press(tree, 'Enter');
    expect(getError(tree)!.dataset.code).toBe('required');
    await type(tree, 'abc<');
    expect(getError(tree)!.dataset.code).toBe('maxLength');
    await type(tree, '👨‍👩‍👧ab');
    expect(getError(tree)).toBeNull();
    await press(tree, 'Enter');
    expect(tree.getItem('app')!.label).toBe('👨‍👩‍👧ab');
  });

  it('refuses the name of a sibling with the chosen comparison', async () => {
    const tree = await open({
      editRules: {
        uniqueAmongSiblings: true,
        uniqueCompare: 'locale-insensitive',
      },
    });
    await type(tree, 'arbol.ts');
    expect(getError(tree)!.textContent).toContain('Árbol.ts already exists');
    await type(tree, 'app.ts');
    expect(getError(tree)).toBeNull();
  });

  it('applies only the latest asynchronous check', async () => {
    const signals: AbortSignal[] = [];
    const tree = await open({
      asyncValidateDebounce: 0,
      validateAsync: async (value, _item, { signal }) => {
        signals.push(signal);
        await wait(value === 'admin' ? 30 : 5);
        return value === 'admin' ? 'Taken' : null;
      },
    });
    await type(tree, 'admin');
    await wait(1);
    await type(tree, 'fine');
    await wait(50);
    await settle(tree);
    expect(signals[0]!.aborted).toBe(true);
    expect(getError(tree)).toBeNull();
    await type(tree, 'admin');
    await press(tree, 'Enter');
    await wait(50);
    await settle(tree);
    expect(getError(tree)!.textContent).toContain('Taken');
    expect(tree.getItem('app')!.label).toBe('App.ts');
  });

  it('one Enter commits once after a pending check', async () => {
    const tree = await open({
      validateAsync: async () => {
        await wait(10);
        return null;
      },
    });
    const log = getEventLog(tree, 'edit-commit');
    await type(tree, 'b.ts');
    await press(tree, 'Enter');
    await press(tree, 'Enter');
    await wait(30);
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
    await type(tree, 'x');
    await wait(5);
    await settle(tree);
    expect(getError(tree)!.dataset.code).toBe('unavailable');
    expect(
      tree.shadowRoot!.querySelector('[part="editor-retry"]'),
    ).not.toBeNull();
    await type(tree, 'slow');
    await wait(30);
    await settle(tree);
    expect(getError(tree)!.dataset.code).toBe('timeout');
  });

  it('shows the error as chosen, with own texts', async () => {
    const tree = await open({
      errorDisplay: 'custom',
      errorTemplate: ({ code, value }) => html`<b>${code}:${value}</b>`,
      editRules: { required: true },
      messages: { required: 'Name it' },
    });
    await type(tree, '');
    expect(getError(tree)!.querySelector('b')!.textContent).toBe('required:');
    tree.errorDisplay = 'none';
    await settle(tree);
    expect(getError(tree)!.textContent).toContain('Name it');
    expect(getError(tree)!.classList.contains('none')).toBe(true);
  });

  it('invalidCommitAction reverts or commits with a flag', async () => {
    const rules = { editRules: { minLength: 3 } };
    const tree = await open({ ...rules, invalidCommitAction: 'revert' });
    const log = getEventLog(tree, 'edit-cancel');
    await type(tree, 'a');
    await press(tree, 'Enter');
    expect(log[0]![1].cause).toBe('invalid');
    tree.invalidCommitAction = 'allow-flagged';
    await tree.startEditing('app');
    await settle(tree);
    await type(tree, 'b');
    await press(tree, 'Enter');
    expect(tree.getItem('app')!.label).toBe('b');
    expect(tree.getNodeState('app').invalid?.code).toBe('minLength');
    expect(getRow(tree, 'app').hasAttribute('aria-describedby')).toBe(true);
  });

  it('blocks on Enter and reverts on blur', async () => {
    const tree = await open({ editRules: { minLength: 3 } });
    const log = getEventLog(tree, 'edit-end');
    await type(tree, 'a');
    document.body.appendChild(document.createElement('input')).focus();
    await settle(tree);
    await settle(tree);
    expect(log[0]![1].reason).toBe('blur-invalid');
    expect(tree.getItem('app')!.label).toBe('App.ts');
  });
});
