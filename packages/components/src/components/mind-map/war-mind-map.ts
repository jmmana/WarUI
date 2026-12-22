import { html, nothing } from 'lit';
import { en } from '@warlockcode/warui-core/i18n/messages/mind-map';
import {
  findTopic,
  getSafeLink,
  readMindMap,
} from '@warlockcode/warui-core/mind-map/tree';
import type { WarMindMapTopic } from '@warlockcode/warui-core/mind-map/types';
import {
  defineFeatures,
  getFeatureController,
  loadFeature,
  renderFeature,
} from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { createWidthWatcher } from '../../base/size-watch.js';
import { WarElement } from '../../base/war-element.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import type { EditingController } from './features/editing.js';
import { MindMapBase } from './mind-map-base.js';
import { mindMapStyles } from './mind-map-styles.js';
import { handleNavigationKey } from './navigation.js';
import { PointerView } from './pointer.js';
import { renderTree } from './tree-view.js';

registerMessages('mindMap', 'en', en);

export type * from '@warlockcode/warui-core/mind-map/types';

const watchWidth = createWidthWatcher();

/**
 * A mind map: one central topic with branches the user can add, rename, move
 * and fold, by pointer or keyboard. Read-only and disabled states, undo, and
 * import and export (JSON, outline, SVG, PNG). Spanish texts:
 * `@warlockcode/warui/locales/es`.
 * @tag war-mind-map
 *
 * @slot toolbar - Buttons of the application, at the end of the toolbar.
 * @csspart toolbar - Editing and zoom buttons.
 * @csspart canvas - The area that pans and zooms.
 * @csspart topic - One topic (also `central` and `selected`).
 * @csspart icon - The icon of a topic.
 * @csspart link - The link mark of a topic.
 * @csspart toggle - The fold button of a topic.
 * @csspart branch - One curve.
 * @csspart editor - The rename field.
 * @csspart note - The note of the selected topic.
 * @cssprop --war-mind-map-height - Height of the component. 30rem by default.
 * @cssprop --war-mind-map-branch-1 - Colour of the first main branch; up to `-6`, then they repeat.
 * @cssprop --war-mind-map-branch-width - Width of the curves.
 * @cssprop --war-mind-map-topic-radius - Corner radius of a topic.
 * @fires {CustomEvent<{value: WarMindMapTopic, previous: WarMindMapTopic, reason: WarMindMapChangeReason}>} war-change - Cancelable; the user or a method is about to change the map.
 * @fires {CustomEvent<{value: WarMindMapTopic}>} war-value-change - The map changed.
 * @fires {CustomEvent<{selectedIds: string[]}>} war-select - The selection changed.
 */
export class WarMindMap extends MindMapBase {
  static readonly formAssociated = true;

  static override styles = [WarElement.styles, mindMapStyles];

  static override features = defineFeatures({
    editing: { props: [], load: () => import('./features/editing.js') },
    io: { props: [], load: () => import('./features/io.js') },
  });

  readonly #pointer = new PointerView(this);
  /** True after Escape: the next Tab leaves the map. */
  #isTabFree = false;

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
    this.disposables.add(
      watchWidth(this, () => {
        if (!this.canvas.placement) this.canvas.place();
        else if (!this.canvas.isMoved) this.canvas.reset();
      }),
    );
    void this.ownerDocument.fonts?.ready.then(() => this.canvas.place());
  }

  /** Loads the editing code while the user may edit; a failure offers a retry. */
  async #loadEditing(): Promise<void> {
    if (!this.isEditable || this.feature('editing')) return;
    this.hasFailed = false;
    this.hasFailed = !(await loadFeature(this, 'editing'));
  }

  /** The topic that holds the Tab stop: the selected one when it is shown. */
  get #activeId(): string {
    const [id] = this.selectedIds;
    const place = id ? findTopic(this.root, id) : undefined;
    if (!place) return this.root.id;
    return place.ancestors.find((topic) => topic.collapsed)?.id ?? id!;
  }

  override willUpdate(changed: Map<string, unknown>): void {
    super.willUpdate(changed);
    setInternalsFormValue(
      this.internals,
      this.isInert ? null : JSON.stringify(this.root),
    );
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);
    this.canvas.place();
    this.canvas.anchor = this.#activeId;
    void this.#loadEditing();
  }

  /** @internal The form is reset to the value attribute. */
  formResetCallback(): void {
    this.value = readMindMap(this.getAttribute('value'));
  }

  /** @internal */
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  /** The topic id of the element an event came from. */
  #getEventId(event: Event, selector: string): string | undefined {
    return (event.target as Element).closest<HTMLElement>(selector)?.dataset.id;
  }

  /** Lets Tab leave after Escape, so that the keyboard is never trapped. */
  #trackEscape(event: KeyboardEvent): boolean {
    if (event.key === 'Tab') return this.#isTabFree;
    if (event.key === 'Shift') return false;
    this.#isTabFree = event.key === 'Escape' && this.isEditable;
    if (this.#isTabFree) this.message = this.getText('mindMapTabFree');
    return false;
  }

  #handleKeydown(event: KeyboardEvent): void {
    const id = this.#getEventId(event, '[role="treeitem"]');
    if (!id || event.defaultPrevented || event.isComposing || this.isInert)
      return;
    if (this.#trackEscape(event)) return;
    if (handleNavigationKey(this, id, event)) event.preventDefault();
    else if (this.isEditable) this.#runEditingKey(id, event);
  }

  /** Hands a key to the editing code, waiting for it when it is still loading. */
  #runEditingKey(id: string, event: KeyboardEvent): void {
    const loaded = getFeatureController<EditingController>(this, 'editing');
    if (loaded) {
      if (loaded.handleKey(id, event)) event.preventDefault();
      return;
    }
    if (!['Tab', 'Enter', 'F2', 'Delete', 'Insert'].includes(event.key)) return;
    if (event.key === 'Tab' && event.shiftKey) return;
    event.preventDefault();
    void this.getEditing().then((editing) => editing?.handleKey(id, event));
  }

  #handleClick(event: Event): void {
    const id = this.#getEventId(event, '.topic');
    const target = event.target as Element;
    if (!id || this.isInert || target.closest('a, input')) return;
    if (target.closest('.toggle')) {
      const topic = findTopic(this.root, id)!.topic;
      this.setCollapsed(id, !topic.collapsed);
    }
    void this.focusTopic(id);
  }

  #handlePointerDown(event: PointerEvent): void {
    if (this.isInert || (event.target as Element).closest('a, input, .toggle'))
      return;
    const id = this.#getEventId(event, '.topic');
    if (!id) return this.#pointer.start(event);
    if (this.isEditable && id !== this.root.id)
      getFeatureController<EditingController>(this, 'editing')?.startDrag(
        id,
        event,
      );
  }

  #handleDoubleClick(event: Event): void {
    const id = this.#getEventId(event, '.topic');
    if (id && !(event.target as Element).closest('a, input, .toggle'))
      void this.startRename(id);
  }

  /** The buttons that only change the view. */
  #renderZoom(t: (key: string) => string) {
    const button = (label: string, text: string, run: () => void) =>
      html`<button
        type="button"
        title=${t(label)}
        aria-label=${t(label)}
        ?disabled=${this.isInert}
        @click=${run}
      >
        ${text}
      </button>`;
    return html`${button('mindMapZoomOut', '−', () => this.zoomOut())}${button('mindMapZoomIn', '+', () => this.zoomIn())}${button('mindMapFit', '⛶', () => this.fit())}`;
  }

  #renderNote() {
    const [id] = this.selectedIds;
    const note = id ? findTopic(this.root, id)?.topic.note : undefined;
    return note
      ? html`<p class="note" part="note" dir="auto">
          <strong>${this.getText('mindMapNote')}:</strong> ${note}
        </p>`
      : nothing;
  }

  /** The pan and zoom area with the branch drawing and the tree. */
  #renderCanvas(label: string) {
    return html` <div
      class="viewport"
      part="canvas"
      @pointerdown=${this.#handlePointerDown}
      @wheel=${this.#pointer.wheel.bind(this.#pointer)}
      @click=${this.#handleClick}
      @dblclick=${this.#handleDoubleClick}
    >
      <div class="world">
        <svg class="branches" aria-hidden="true"></svg>
        <ul
          role="tree"
          aria-label=${label}
          aria-describedby="hint"
          aria-disabled=${this.isInert ? 'true' : nothing}
          @keydown=${this.#handleKeydown}
          @focusout=${() => (this.#isTabFree = false)}
        >
          ${renderTree(this, this.#activeId)}
        </ul>
      </div>
    </div>`;
  }

  override render() {
    const t = this.getText;
    const label = this.label || t('mindMapLabel');
    return html`<div class="frame">
      ${
        this.hasFailed
          ? html`<div class="failure" role="alert">
              ${t('mindMapLoadError')}
              <button type="button" @click=${() => void this.#loadEditing()}>
                ${t('mindMapRetry')}
              </button>
            </div>`
          : nothing
      }
      <div
        class="toolbar"
        part="toolbar"
        role="group"
        aria-label=${t('mindMapToolbar')}
      >
        ${this.isEditable ? renderFeature(this, 'editing', []) : nothing}
        <span class="spacer"></span>${this.#renderZoom(t)}<slot
          name="toolbar"
        ></slot>
      </div>
      ${this.#renderCanvas(label)} ${this.#renderNote()}
      <p class="hint" id="hint">
        ${t(this.isEditable ? 'mindMapHint' : 'mindMapReadHint')}
      </p>
      <div class="hidden" role="status">${this.message}</div>
    </div>`;
  }
}

defineWarElement('mind-map', WarMindMap);

declare global {
  interface HTMLElementTagNameMap {
    'war-mind-map': WarMindMap;
  }
}
