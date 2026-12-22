/** Checkboxes with a mixed state on parents (loaded when `checkboxes` is set). */
import { css } from 'lit';
import {
  TreeSelection,
  type TreeSelectionNode,
} from '@warlockcode/warui-core/listbox/tree-selection';
import type { TreeNode } from '../tree-view-data.js';
import type { ChecksFeature, TreeViewHost } from '../tree-view-host.js';

export const styles = css`
  [part='checkbox'] {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 1rem;
    block-size: 1rem;
    border: 1.5px solid
      color-mix(in srgb, var(--war-color-on-surface) 65%, transparent);
    border-radius: 3px;
    background: var(--war-color-surface);
    color: var(--war-color-on-primary);
    font-size: 0.75rem;
    line-height: 1;
  }
  [part='checkbox']:not([data-state='false']) {
    background: var(--war-color-primary);
    border-color: var(--war-color-primary);
  }
  [part='checkbox'][data-state='true']::after {
    content: '✓';
  }
  [part='checkbox'][data-state='mixed']::after {
    content: '−';
  }
  .row[aria-disabled='true'] [part='checkbox'] {
    opacity: 0.45;
  }
  @media (forced-colors: active) {
    [part='checkbox'] {
      forced-color-adjust: none;
      background: Canvas;
      border-color: CanvasText;
      color: CanvasText;
    }
    [part='checkbox']:not([data-state='false']) {
      background: Canvas;
      border-color: CanvasText;
      color: CanvasText;
    }
  }
`;

type Entry = TreeSelectionNode<TreeNode>;

class Checks implements ChecksFeature {
  #byId = new Map<string, Entry>();
  #roots: Entry[] = [];
  #revision = -1;
  #applied: readonly string[] | undefined;
  /** Keys asked for whose nodes have not been loaded yet. */
  #pending: readonly string[] = [];
  #isSeeded = false;
  #selection: TreeSelection<TreeNode, string>;

  constructor(private readonly host: TreeViewHost) {
    this.#selection = this.#create();
  }

  #create(): TreeSelection<TreeNode, string> {
    const byId = () => this.#byId;
    const roots = () => this.#roots;
    const host = this.host;
    return new TreeSelection<TreeNode, string>(
      {
        find: (id) => byId().get(id),
        get nodes() {
          return roots();
        },
      },
      {
        get mode() {
          return host.checkMode;
        },
        output: 'all',
        getValue: (node) => node.id,
        isDisabled: (node) => host.data.isDisabled(node),
      },
    );
  }

  /** Follows the data and the controlled or default checks. */
  #sync(): TreeSelection<TreeNode, string> {
    const { host } = this;
    const model = host.data.model;
    const isNew = model.rev !== this.#revision;
    if (isNew) {
      this.#revision = model.rev;
      this.#byId.clear();
      const enter = (node: TreeNode): Entry => {
        const entry = {
          id: node.id,
          item: node,
          children: node.children.map(enter),
        };
        this.#byId.set(node.id, entry);
        return entry;
      };
      this.#roots = model.roots.map(enter);
    }
    const controlled = host.checkedKeys;
    if (controlled) {
      if (isNew || controlled !== this.#applied) {
        this.#applied = controlled;
        this.#selection.setValues(controlled.map(String), false);
      }
    } else if (!this.#isSeeded && this.#roots.length) {
      this.#isSeeded = true;
      this.#pending = this.#selection.setValues(
        (host.defaultCheckedKeys ?? []).map(String),
        false,
      );
    } else if (isNew) this.#applyPending();
    return this.#selection;
  }

  #applyPending(): void {
    this.#pending = this.#pending.filter((key) => {
      if (!this.#byId.has(key)) return true;
      if (this.#selection.stateOf(key) !== 'all') this.#selection.toggle(key);
      return false;
    });
  }

  state(key: string): boolean | 'mixed' {
    const state = this.#sync().stateOf(key);
    return state === 'some' ? 'mixed' : state === 'all';
  }

  checkedKeys(): string[] {
    return this.#sync().values();
  }

  toggle(key: string): void {
    const selection = this.#sync();
    if (!selection.toggle(key)) return;
    const detail = {
      checkedKeys: selection.values(),
      mixedKeys: [...this.#byId.keys()].filter(
        (id) => selection.stateOf(id) === 'some',
      ),
    };
    // A controlled tree goes back to what the application says until it answers.
    if (this.host.checkedKeys) this.#applied = undefined;
    this.host.emitEvent('check-change', detail);
    this.host.requestUpdate();
  }

  loaded(key: string): void {
    this.#sync().inherit(key);
    this.#applyPending();
  }

  reset(): void {
    this.#isSeeded = false;
    this.#selection = this.#create();
    this.#revision = -1;
  }

  hostUpdate(): void {}
}

/** Creates the checks of one tree. */
export function createController(host: TreeViewHost): ChecksFeature {
  return new Checks(host);
}
