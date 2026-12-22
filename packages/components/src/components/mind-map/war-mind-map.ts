import { html, nothing } from 'lit';
import { en } from '@warlockcode/warui-core/i18n/messages/mind-map';
import { findTopic, readMindMap } from '@warlockcode/warui-core/mind-map/tree';
import { defineFeatures } from '../../base/features.js';
import { watchLocale } from '../../base/locale-watch.js';
import { registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { createWidthWatcher } from '../../base/size-watch.js';
import { WarElement } from '../../base/war-element.js';
import { setInternalsFormValue } from '../../functions/form/set-internals-form-value.js';
import { MindMapBase } from './mind-map-base.js';
import { mindMapStyles } from './mind-map-styles.js';
import { renderToolbar } from './toolbar-view.js';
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
 * @fires {CustomEvent<WarMindMapTopic>} war-value-change - The map changed; the detail is the new map.
 * @fires {CustomEvent<{selectedIds: string[]}>} war-select - The selection changed.
 */
export class WarMindMap extends MindMapBase {
  static readonly formAssociated = true;

  static override styles = [WarElement.styles, mindMapStyles];

  static override features = defineFeatures({
    interaction: {
      props: [],
      load: () => import('./features/interaction.js'),
    },
    editing: { props: [], load: () => import('./features/editing.js') },
    io: { props: [], load: () => import('./features/io.js') },
  });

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

  /** Downloads what using the map needs, at the first sign of use. */
  #loadOnUse(): void {
    if (this.isInert) return;
    void this.getInteraction();
    if (this.isEditable) this.edit(() => {});
  }

  #handleRetry(): void {
    this.hasFailed = false;
    this.#loadOnUse();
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
  }

  /** @internal The form is reset to the value attribute. */
  formResetCallback(): void {
    this.value = readMindMap(this.getAttribute('value'));
  }

  /** @internal */
  formDisabledCallback(disabled: boolean): void {
    this.formDisabled = disabled;
  }

  /** Lets Tab leave after Escape, so that the keyboard is never trapped. */
  #handleEscape(event: KeyboardEvent): boolean {
    if (event.key === 'Tab') return this.#isTabFree;
    if (event.key === 'Shift') return false;
    this.#isTabFree = event.key === 'Escape' && this.isEditable;
    if (this.#isTabFree) this.ui.message = this.getText('mindMapTabFree');
    return false;
  }

  #handleKeydown(event: KeyboardEvent): void {
    const target = event.target as Element;
    const id = target.closest<HTMLElement>('[role="treeitem"]')?.dataset.id;
    if (!id || event.defaultPrevented || event.isComposing || this.isInert)
      return;
    if (this.#handleEscape(event)) return;
    // Before the code is here the page must already not scroll or move on.
    if (this.#isOwnKey(event)) event.preventDefault();
    this.interact((module) => module.handleKey(this, id, event));
  }

  #isOwnKey({ key, shiftKey }: KeyboardEvent): boolean {
    if (/^(Arrow.*| |Home|End)$/.test(key)) return true;
    if (!this.isEditable || (key === 'Tab' && shiftKey)) return false;
    return /^(Tab|Enter|F2|Delete|Insert)$/.test(key);
  }

  /** Hands a pointer event to the interaction code, keeping what it happened on. */
  #handleForward(
    type: 'handleClick' | 'handleDoubleClick' | 'handlePointerDown',
    event: MouseEvent,
  ): void {
    if (this.isInert) return;
    const target = event.target as Element;
    this.interact((module) =>
      module[type](this, target, event as PointerEvent),
    );
  }

  #handleWheel(event: WheelEvent): void {
    const isZoom = event.ctrlKey || event.metaKey;
    if (isZoom) event.preventDefault();
    if (isZoom || this.matches(':focus-within'))
      this.interact((module) => module.handleWheel(this, event));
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
      @pointerdown=${(event: PointerEvent) => this.#handleForward('handlePointerDown', event)}
      @wheel=${this.#handleWheel}
      @click=${(event: MouseEvent) => this.#handleForward('handleClick', event)}
      @dblclick=${(event: MouseEvent) => this.#handleForward('handleDoubleClick', event)}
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
    return html`<div
      class="frame"
      @pointerenter=${() => this.#loadOnUse()}
      @focusin=${() => this.#loadOnUse()}
    >
      ${
        this.hasFailed
          ? html`<div class="failure" role="alert">
              ${t('mindMapLoadError')}
              <button type="button" @click=${() => this.#handleRetry()}>
                ${t('mindMapRetry')}
              </button>
            </div>`
          : nothing
      }
      ${renderToolbar(this)} ${this.#renderCanvas(label)} ${this.#renderNote()}
      <p class="hint" id="hint">
        ${t(this.isEditable ? 'mindMapHint' : 'mindMapReadHint')}
      </p>
      <div class="hidden" role="status">${this.ui.message}</div>
    </div>`;
  }
}

defineWarElement('mind-map', WarMindMap);

declare global {
  interface HTMLElementTagNameMap {
    'war-mind-map': WarMindMap;
  }
}
