/** State and public API of `war-mind-map`; the element itself draws it. */
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import {
  findTopic,
  patchTopic,
  readMindMap,
} from '@warlockcode/warui-core/mind-map/tree';
import type {
  WarMindMapChangeReason,
  WarMindMapImageFormat,
  WarMindMapLayout,
  WarMindMapOutlineFormat,
  WarMindMapTopic,
  WarMindMapTopicPatch,
} from '@warlockcode/warui-core/mind-map/types';
import {
  featureModule,
  getFeatureController,
  loadFeature,
} from '../../base/features.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage } from '../../base/messages.js';
import { WarElement } from '../../base/war-element.js';
import { MapCanvas } from './canvas.js';
import { MapUi } from './ui-state.js';
import type { EditingController } from './features/editing.js';

export type Translate = (
  key: string,
  values?: Record<string, string | number>,
) => string;

type InteractionModule = typeof import('./features/interaction.js');
type DetailsModule = typeof import('./features/details.js');
type IoModule = typeof import('./features/io.js');

const valueConverter = {
  fromAttribute: (text: string | null) => readMindMap(text),
  toAttribute: JSON.stringify,
};

export class MindMapBase extends WarElement {
  static override properties = {
    value: { converter: valueConverter },
    layout: { reflect: true },
    readOnly: { type: Boolean, attribute: 'readonly', reflect: true },
    disabled: { type: Boolean, reflect: true },
    name: { reflect: true },
    label: {},
    selectedIds: { attribute: false },
    hasFailed: { state: true },
    formDisabled: { state: true },
  };

  /** The central topic with its subtopics. Set a new object to change it; it is never changed in place. */
  declare value: WarMindMapTopic;
  declare layout: WarMindMapLayout;
  declare readOnly: boolean;
  declare disabled: boolean;
  declare name: string;
  declare label: string;
  /** The selected topic; one in this version. */
  declare selectedIds: string[];
  declare protected hasFailed: boolean;
  declare protected formDisabled: boolean;
  /** @internal */
  readonly internals = this.attachInternals?.();
  /** @internal State of the view that is not part of the API. */
  readonly ui = new MapUi(() => this.requestUpdate());
  /** @internal Pan, zoom and the placed boxes. */
  readonly canvas = new MapCanvas(this);
  /** @internal The value this element set itself. */
  appliedValue: WarMindMapTopic | undefined;
  #root: { from: unknown; topic: WarMindMapTopic } | undefined;

  constructor() {
    super();
    this.value = { id: 'topic-1', text: '' };
    this.layout = 'both';
    this.readOnly = this.disabled = this.formDisabled = this.hasFailed = false;
    this.name = this.label = '';
    this.selectedIds = [];
  }

  /** @internal The value as a checked tree. */
  get root(): WarMindMapTopic {
    if (this.#root?.from !== this.value)
      this.#root = { from: this.value, topic: readMindMap(this.value) };
    return this.#root.topic;
  }

  /** @internal True when the user may not use the map at all. */
  get isInert(): boolean {
    return this.disabled || this.formDisabled;
  }

  /** @internal True when the user may change the topics. */
  get isEditable(): boolean {
    return !this.readOnly && !this.isInert;
  }

  /** @internal Looks a text up in the language of the page. */
  get getText(): Translate {
    const locale = resolveLocale(closestAttribute(this, 'lang'));
    return (key, values) => lookupMessage(key, locale, values);
  }

  /** @internal False once the application set a different map. */
  get isOwnValue(): boolean {
    const own = this.appliedValue;
    if (!own) return false;
    // A wrapper may hand the same map back as another object, such as a proxy.
    return (
      this.value === own || JSON.stringify(this.root) === JSON.stringify(own)
    );
  }

  /** @internal The text of a topic as it is shown. */
  getName(topic: WarMindMapTopic): string {
    return topic.text || this.getText('mindMapCentral');
  }

  /** @internal Asks the application, then applies a new tree. */
  apply(value: WarMindMapTopic, reason: WarMindMapChangeReason): boolean {
    const previous = this.root;
    if (value === previous) return false;
    const detail = { value, previous, reason };
    if (!this.emit('change', detail, { cancelable: true })) return false;
    this.value = this.appliedValue = value;
    // The detail is the map itself, as the two-way bindings of the wrappers read it.
    this.emit('value-change', value);
    return true;
  }

  /** @internal Selects one topic and says so. */
  select(id: string): void {
    if (this.selectedIds.length === 1 && this.selectedIds[0] === id) return;
    this.selectedIds = [id];
    this.emit('select', { selectedIds: this.selectedIds });
  }

  /** Folds or unfolds a topic. */
  setCollapsed(id: string, collapsed: boolean): void {
    const topic = findTopic(this.root, id)?.topic;
    if (!topic?.children || Boolean(topic.collapsed) === collapsed) return;
    this.canvas.anchor = id;
    this.apply(patchTopic(this.root, id, { collapsed }), 'toggle');
  }

  /** @internal The interaction code, loaded on the first use. */
  async getInteraction(): Promise<InteractionModule | undefined> {
    const module = await loadFeature<InteractionModule>(this, 'interaction');
    if (!module) this.hasFailed = true;
    return module;
  }

  /** @internal Runs with the interaction code, at once when it is here; calls keep their order. */
  interact(run: (module: InteractionModule) => void): void {
    const loaded = featureModule<InteractionModule>(this, 'interaction');
    if (loaded) run(loaded);
    else void this.getInteraction().then((module) => module && run(module));
  }

  /** @internal Runs with the editing code, at once when it is here. */
  edit(run: (editing: EditingController) => void): void {
    const loaded = getFeatureController<EditingController>(this, 'editing');
    if (loaded) run(loaded);
    else
      void this.getEditing().then((editing) => {
        if (editing) run(editing);
        else this.hasFailed = true;
      });
  }

  /** Unfolds the ancestors of a topic, selects it, focuses it and brings it into view. */
  async focusTopic(id: string): Promise<void> {
    await (await this.getInteraction())?.focusTopic(this, id);
  }

  /** Shows the whole map. */
  fit(): void {
    this.interact((module) => module.applyFit(this));
  }

  /** Makes the topics larger. */
  zoomIn(): void {
    this.interact((module) => module.applyZoom(this, 1.2));
  }

  /** Makes the topics smaller. */
  zoomOut(): void {
    this.interact((module) => module.applyZoom(this, 1 / 1.2));
  }

  /** @internal Shows or hides the panel of the selected topic. */
  async toggleDetails(): Promise<void> {
    this.ui.isPanelOpen = !this.ui.isPanelOpen;
    if (!this.ui.isPanelOpen || !this.isEditable) return;
    this.select(this.selectedIds[0] ?? this.root.id);
    const module = await loadFeature<DetailsModule>(this, 'details');
    if (!module) this.hasFailed = true;
    else {
      this.requestUpdate();
      await this.updateComplete;
      module.focusPanel(this);
    }
  }

  /** @internal The editing feature, loaded. */
  async getEditing(): Promise<EditingController | undefined> {
    await loadFeature(this, 'editing');
    return getFeatureController<EditingController>(this, 'editing');
  }

  /** Adds a subtopic and returns its id. */
  async addChild(
    parentId: string,
    topic?: WarMindMapTopicPatch,
  ): Promise<string | undefined> {
    return (await this.getEditing())?.addChild(parentId, topic);
  }

  /** Adds a topic after another one of the same parent and returns its id. */
  async addSibling(
    id: string,
    topic?: WarMindMapTopicPatch,
  ): Promise<string | undefined> {
    return (await this.getEditing())?.addSibling(id, topic);
  }

  /** Changes the text, note, link, icon or colour of a topic. */
  async updateTopic(id: string, patch: WarMindMapTopicPatch): Promise<void> {
    (await this.getEditing())?.update(id, patch);
  }

  /** Removes a topic and its subtopics; the central topic stays. */
  async removeTopic(id: string): Promise<void> {
    (await this.getEditing())?.remove(id);
  }

  /** Moves a topic under another one, at a position counted without the moved topic. */
  async moveTopic(id: string, parentId: string, index?: number): Promise<void> {
    (await this.getEditing())?.move(id, parentId, index);
  }

  /** Starts renaming a topic in place. */
  async startRename(id: string): Promise<void> {
    if (this.isEditable) (await this.getEditing())?.startRename(id);
  }

  /** Takes back the last change. */
  async undo(): Promise<void> {
    (await this.getEditing())?.undo();
  }

  /** Makes the last undone change again. */
  async redo(): Promise<void> {
    (await this.getEditing())?.redo();
  }

  /** The import and export code, loaded on the first use. */
  async #getIo(): Promise<IoModule> {
    const io = await loadFeature<IoModule>(this, 'io');
    if (!io)
      throw new Error('war-mind-map: import and export could not be loaded');
    return io;
  }

  /** The map as JSON text. */
  exportJson(): Promise<string> {
    return Promise.resolve(JSON.stringify(this.root, null, 2));
  }

  /** Replaces the map from JSON text; false when it is not a topic. */
  async importJson(text: string): Promise<boolean> {
    return (await this.#getIo()).parseJsonMap(this, text);
  }

  /** The map as a Markdown or plain indented outline. */
  async exportOutline(format?: WarMindMapOutlineFormat): Promise<string> {
    return (await this.#getIo()).formatOutline(this, format);
  }

  /** Replaces the map from a Markdown or indented outline; false when it has no topic. */
  async importOutline(text: string): Promise<boolean> {
    return (await this.#getIo()).parseOutlineMap(this, text);
  }

  /** A picture of the visible topics. */
  async exportImage(format?: WarMindMapImageFormat): Promise<Blob> {
    return (await this.#getIo()).createImage(this, format);
  }
}
