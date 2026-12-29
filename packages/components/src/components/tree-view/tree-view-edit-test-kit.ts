/** Helpers of the renaming tests. */
import { expect } from 'vitest';
import { createTree } from './tree-view-test-kit.js';
import type { WarTreeView } from './war-tree-view.js';

/** Resolves after `ms` milliseconds. */
export const createDelay = (ms = 0) =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** Waits for the tree to finish its pending work. */
export async function syncTree(tree: WarTreeView) {
  await createDelay();
  await tree.updateComplete;
}

/** The text input of the open editor. */
export const getInput = (tree: WarTreeView) =>
  tree.shadowRoot!.querySelector<HTMLInputElement>('[part="editor-input"]')!;
/** The error message of the open editor, if any. */
export const getError = (tree: WarTreeView) =>
  tree.shadowRoot!.querySelector<HTMLElement>('[part="editor-error"]');

/** An editable tree with `src` open and the editor on `app`. */
export async function open(props: Partial<WarTreeView> = {}, key = 'app') {
  const tree = await createTree({
    editable: true,
    defaultExpandedKeys: ['src'],
    ...props,
  });
  expect(await tree.startEditing(key)).toBe(true);
  await syncTree(tree);
  return tree;
}

/** Writes `value` in the editor as a user would. */
export async function setEditorValue(tree: WarTreeView, value: string) {
  const input = getInput(tree);
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await syncTree(tree);
}

/** Presses a key in the editor. */
export async function emitEditorKey(
  tree: WarTreeView,
  key: string,
  init: KeyboardEventInit = {},
) {
  getInput(tree).dispatchEvent(
    new KeyboardEvent('keydown', {
      key,
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    }),
  );
  await syncTree(tree);
  await syncTree(tree);
}

/** Records the events named, with their detail. */
export const getEventLog = (tree: WarTreeView, ...names: string[]) => {
  const log: [string, Record<string, unknown>][] = [];
  for (const name of names)
    tree.addEventListener(`war-${name}`, (event) =>
      log.push([name, (event as CustomEvent<Record<string, unknown>>).detail]),
    );
  return log;
};

export const LIFECYCLE = [
  'edit-start',
  'edit-value-change',
  'edit-commit',
  'edit-cancel',
  'edit-end',
  'edit-refused',
];
