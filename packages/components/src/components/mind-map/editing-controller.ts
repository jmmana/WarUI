/** Changes to the topics of one map, with their history. */
import { html, type ReactiveController } from 'lit';
import {
  DiagramHistory,
  type DiagramHistoryCommand,
} from '@warlockcode/warui-core/diagram/history';
import {
  createIdSource,
  deleteTopic,
  findTopic,
  insertTopic,
  keepCollapsed,
  listTopics,
  patchTopic,
  relocateTopic,
} from '@warlockcode/warui-core/mind-map/tree';
import type {
  WarMindMapChangeReason,
  WarMindMapTopic,
  WarMindMapTopicPatch,
} from '@warlockcode/warui-core/mind-map/types';
import { handleTopicDrag } from './drag.js';
import { handleEditingKey } from './editing-keys.js';
import type { MindMapBase } from './mind-map-base.js';
import { focusItem, updateReveal } from './view-actions.js';

export class EditingController implements ReactiveController {
  /** The renaming of a just added topic is one undo step with the adding. */
  readonly #history = new DiagramHistory({
    limit: 100,
    mergeWindowMs: Infinity,
  });
  #newId = '';

  constructor(private readonly host: MindMapBase) {}

  hostConnected(): void {}

  /** False once the application set a different map. */
  get #isOwnValue(): boolean {
    const { appliedValue: own, value, root } = this.host;
    if (!own) return false;
    // A wrapper may hand the same map back as another object, such as a proxy.
    return value === own || JSON.stringify(root) === JSON.stringify(own);
  }

  /** A value set by the application starts a new history. */
  #syncHistory(): void {
    if (!this.#isOwnValue) this.#history.clear();
  }

  get canUndo(): boolean {
    return this.#isOwnValue && this.#history.canUndo;
  }

  get canRedo(): boolean {
    return this.#isOwnValue && this.#history.canRedo;
  }

  /** Applies a new tree and records how to take it back. */
  commit(
    next: WarMindMapTopic,
    reason: WarMindMapChangeReason,
    mergeKey?: string,
  ): boolean {
    this.#syncHistory();
    const { host } = this;
    const previous = host.root;
    if (!host.apply(next, reason)) return false;
    // An edit made from inside the map counts as working in it.
    if (host.matches(':focus-within')) host.ui.isArmed = true;
    let after = next;
    const restore = (tree: WarMindMapTopic, why: WarMindMapChangeReason) => {
      if (!host.apply(keepCollapsed(tree, host.root), why))
        throw new Error('canceled');
    };
    const command: DiagramHistoryCommand & { after: WarMindMapTopic } = {
      after: next,
      mergeKey,
      execute: () => {},
      undo: () => restore(previous, 'undo'),
      redo: () => restore(after, 'redo'),
      merge: (newer) => {
        after = (newer as typeof command).after;
        return true;
      },
    };
    this.#history.execute(command);
    return true;
  }

  undo(): void {
    this.#handleStep(
      'mindMapUndone',
      () => this.canUndo && this.#history.undo(),
    );
  }

  redo(): void {
    this.#handleStep(
      'mindMapRedone',
      () => this.canRedo && this.#history.redo(),
    );
  }

  #handleStep(message: string, run: () => boolean): void {
    this.host.ui.editingId = '';
    this.#newId = '';
    if (!run()) return;
    this.host.ui.message = this.host.getText(message);
    void this.#focusSelected();
  }

  /** Keeps the focus on the selected topic when a change moved or removed it. */
  async #focusSelected(): Promise<void> {
    const { host } = this;
    const hadFocus = host.matches(':focus-within');
    const [id] = host.selectedIds;
    if (!id || !findTopic(host.root, id)) host.select(host.root.id);
    await host.updateComplete;
    if (hadFocus) focusItem(host, host.selectedIds[0]!);
  }

  /** Inserts a new topic, selects it and returns its id. */
  #createTopic(
    parentId: string,
    index: number | undefined,
    data?: WarMindMapTopicPatch,
  ): string | undefined {
    const { root } = this.host;
    if (!findTopic(root, parentId)) return undefined;
    const id = createIdSource(
      new Set(listTopics(root).map((topic) => topic.id)),
    )();
    const topic = { text: this.host.getText('mindMapNewTopic'), ...data, id };
    const next = insertTopic(root, parentId, topic, index);
    this.host.canvas.anchor = parentId;
    if (!this.commit(next, 'add', `new-${id}`)) return undefined;
    this.host.select(id);
    this.host.ui.message = this.host.getText('mindMapAdded');
    return id;
  }

  addChild(parentId: string, data?: WarMindMapTopicPatch): string | undefined {
    return this.#createTopic(parentId, undefined, data);
  }

  /** A sibling after the topic; the central topic gets a subtopic. */
  addSibling(id: string, data?: WarMindMapTopicPatch): string | undefined {
    const place = findTopic(this.host.root, id);
    if (!place) return undefined;
    if (!place.parent) return this.addChild(id, data);
    return this.#createTopic(place.parent.id, place.index + 1, data);
  }

  /** Adds by the user: the new topic opens for renaming. */
  addAndRename(id: string, kind: 'child' | 'sibling'): void {
    const added = kind === 'child' ? this.addChild(id) : this.addSibling(id);
    if (!added) return;
    this.#newId = added;
    this.startRename(added);
  }

  update(id: string, patch: WarMindMapTopicPatch): void {
    const merge = id === this.#newId ? `new-${id}` : undefined;
    this.host.canvas.anchor = id;
    this.commit(patchTopic(this.host.root, id, patch), 'update', merge);
  }

  remove(id: string): void {
    const { host } = this;
    const place = findTopic(host.root, id);
    if (!place?.parent) return;
    const siblings = place.parent.children!;
    const next =
      siblings[place.index + 1] ?? siblings[place.index - 1] ?? place.parent;
    host.canvas.anchor = place.parent.id;
    if (!this.commit(deleteTopic(host.root, id), 'remove')) return;
    host.ui.message = host.getText('mindMapRemoved', {
      name: host.getName(place.topic),
    });
    host.select(next.id);
    void this.#focusSelected();
  }

  move(id: string, parentId: string, index?: number): void {
    const { host } = this;
    host.canvas.anchor = parentId;
    if (!this.commit(relocateTopic(host.root, id, parentId, index), 'move'))
      return;
    const place = findTopic(host.root, id)!;
    host.ui.message = host.getText('mindMapMoved', {
      name: host.getName(place.topic),
      parent: host.getName(place.parent!),
      position: place.index + 1,
    });
    host.select(id);
    void this.#focusSelected();
  }

  startRename(id: string): void {
    const { host } = this;
    if (!findTopic(host.root, id)) return;
    host.select(id);
    host.ui.editingId = id;
    void host.updateComplete.then(() => {
      const input = host.renderRoot.querySelector<HTMLInputElement>('.editor');
      input?.focus({ preventScroll: true });
      input?.select();
      // The field changed the size of its topic.
      host.canvas.place();
      updateReveal(host.canvas, id);
    });
  }

  /** Ends renaming; an empty or unchanged text keeps the old one. */
  endRename(text: string | undefined, refocus: boolean): void {
    const { host } = this;
    const id = host.ui.editingId;
    if (!id) return;
    host.ui.editingId = '';
    const next = text?.trim();
    if (next && next !== findTopic(host.root, id)?.topic.text) {
      const merge = id === this.#newId ? `new-${id}` : undefined;
      host.canvas.anchor = id;
      this.commit(patchTopic(host.root, id, { text: next }), 'rename', merge);
    }
    this.#newId = '';
    if (refocus) void host.updateComplete.then(() => focusItem(host, id));
  }

  /** Enter keeps the typing, Escape drops it, Tab goes on to a subtopic. */
  handleEditorKey(event: KeyboardEvent, input: HTMLInputElement): void {
    event.stopPropagation();
    if (event.isComposing || !['Enter', 'Escape', 'Tab'].includes(event.key))
      return;
    if (event.key === 'Tab' && event.shiftKey) return;
    event.preventDefault();
    const id = this.host.ui.editingId;
    this.endRename(
      event.key === 'Escape' ? undefined : input.value,
      event.key !== 'Tab',
    );
    if (event.key === 'Tab')
      void this.host.updateComplete.then(() => this.addAndRename(id, 'child'));
  }

  /** The rename field, drawn in place of the text of a topic. */
  renderEditor(topic: WarMindMapTopic) {
    return html`<input
      class="editor"
      part="editor"
      dir="auto"
      aria-label=${this.host.getText('mindMapRenameField')}
      size=${Math.max(6, Math.min(24, topic.text.length + 1))}
      .value=${topic.text}
      @keydown=${(event: KeyboardEvent) => this.handleEditorKey(event, event.target as HTMLInputElement)}
      @blur=${(event: FocusEvent) => this.endRename((event.target as HTMLInputElement).value, false)}
    />`;
  }

  handleKey(id: string, event: KeyboardEvent): boolean {
    return handleEditingKey(this, this.host, id, event);
  }

  startDrag(
    id: string,
    target: Element,
    event: PointerEvent,
    isHeld = false,
  ): void {
    handleTopicDrag(this, this.host, id, target, event, isHeld);
  }
}
