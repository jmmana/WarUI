import { html } from 'lit';
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { en } from '@warlockcode/warui-core/i18n/messages/image-editor-shell';
import {
  defineFeatures,
  getFeatureController,
  loadFeature,
  renderFeature,
} from '../../base/features.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import type { EditorController } from './editor-controller.js';
import { imageEditorStyles } from './image-editor-styles.js';
import type {
  WarImageEditorExportOptions,
  WarImageEditorSource,
  WarImageEditorState,
  WarImageEditorTool,
} from './image-editor-types.js';

registerMessages('image-editor-shell', 'en', en);

export type * from './image-editor-types.js';

/**
 * Prepares a photo or screenshot before it is uploaded: crop, rotate, flip,
 * resize, adjust, annotate and redact, with undo, and export to a `Blob`. The
 * original pixels are never changed and nothing is sent anywhere. Spanish
 * texts: `@warlockcode/warui/locales/es`.
 * @tag war-image-editor
 *
 * @slot empty - Shown while there is no image, such as a file button.
 * @slot toolbar-end - The application's own buttons, after the tools.
 * @csspart toolbar - Row of tools.
 * @csspart tool - One toolbar button.
 * @csspart stage - Area that shows the image.
 * @csspart canvas - The picture.
 * @csspart panel - Controls of the active tool.
 * @csspart crop-box - The crop rectangle.
 * @csspart handle - A drag handle.
 * @csspart object - Outline of one annotation.
 * @csspart status - Loading and empty messages.
 * @csspart error - Error message.
 * @fires {CustomEvent<WarImageEditorLoadDetail>} war-load - An image is ready to edit.
 * @fires {CustomEvent<WarImageEditorErrorDetail>} war-error - Loading or exporting failed.
 * @fires {CustomEvent<WarImageEditorChangeDetail>} war-change - The edits changed.
 * @fires {CustomEvent<{tool: string}>} war-tool-change - The user chose a tool.
 * @fires {CustomEvent<WarImageEditorExportDetail>} war-export - An image was exported.
 */
export class WarImageEditor extends WarElement {
  static override styles = [WarElement.styles, imageEditorStyles];

  static override features = defineFeatures({
    editor: {
      props: { src: '', editState: null },
      load: () => import('./features/editor.js'),
    },
    crop: { props: {}, load: () => import('./features/crop.js') },
    adjust: { props: {}, load: () => import('./features/adjust.js') },
    annotate: { props: {}, load: () => import('./features/annotate.js') },
    export: { props: {}, load: () => import('./features/export.js') },
  });

  static override properties = {
    src: { type: String },
    editState: { attribute: false },
    label: { type: String },
    tool: { type: String, reflect: true },
    tools: { attribute: false },
    aspect: { type: String },
    aspects: { attribute: false },
    crossOrigin: { type: String, attribute: 'crossorigin' },
    maxFileSize: { type: Number, attribute: 'max-file-size' },
    maxPixels: { type: Number, attribute: 'max-pixels' },
    previewSize: { type: Number, attribute: 'preview-size' },
    hasFailed: { state: true },
  };

  /** The image: a `File`, a `Blob` or an address. */
  declare src: WarImageEditorSource;
  /** Saved edits to apply to the image. */
  declare editState: WarImageEditorState | null;
  /** Accessible name of the editor. */
  declare label: string;
  /** The open tool, or an empty string. */
  declare tool: WarImageEditorTool | '';
  /** The tools offered, in order. */
  declare tools: WarImageEditorTool[];
  /** Crop ratio: `free`, `original` or `width:height`. */
  declare aspect: string;
  /** The ratios offered in the crop tool. */
  declare aspects: string[];
  /** How an address is requested: `anonymous`, `use-credentials` or `none`. */
  declare crossOrigin: string;
  /** Largest file accepted, in bytes. */
  declare maxFileSize: number;
  /** Largest image accepted, and largest export, in pixels. */
  declare maxPixels: number;
  /** Longest side of the copy that is edited on screen. */
  declare previewSize: number;
  declare protected hasFailed: boolean;

  constructor() {
    super();
    this.src = '';
    this.editState = null;
    this.label = '';
    this.tool = '';
    this.tools = ['crop', 'adjust', 'annotate', 'export'];
    this.aspect = 'free';
    this.aspects = [
      'free',
      'original',
      '1:1',
      '4:3',
      '3:2',
      '16:9',
      '3:4',
      '9:16',
    ];
    this.crossOrigin = 'anonymous';
    this.maxFileSize = 50_000_000;
    this.maxPixels = 40_000_000;
    this.previewSize = 1600;
    this.hasFailed = false;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    this.disposables.add(watchLocale(this, () => this.requestUpdate()));
  }

  /** Opens an image and resolves with whether it could be read. */
  async load(source: WarImageEditorSource): Promise<boolean> {
    this.src = source;
    const editor = await this.#getEditor();
    return editor ? editor.open(source) : false;
  }

  /** The edits as plain JSON, or `null` without an image. */
  async getState(): Promise<WarImageEditorState | null> {
    return (await this.#getEditor())?.getState() ?? null;
  }

  /** Applies saved edits (an object or its JSON); `false` if they are not valid. */
  async setState(state: WarImageEditorState | string): Promise<boolean> {
    return (await this.#getEditor())?.setState(state) ?? false;
  }

  /** Reverses the last edit. */
  async undo(): Promise<void> {
    (await this.#getEditor())?.undo();
  }

  /** Repeats the last reversed edit. */
  async redo(): Promise<void> {
    (await this.#getEditor())?.redo();
  }

  /** Removes every edit; this can be undone. */
  async reset(): Promise<void> {
    (await this.#getEditor())?.reset();
  }

  /** The edited image at full size. Metadata of the original is not kept. */
  async export(options: WarImageEditorExportOptions = {}): Promise<Blob> {
    const editor = await this.#getEditor();
    if (!editor) throw new Error('The image editor is not connected.');
    return editor.export(options);
  }

  /** The loaded editing code of this element, once it is in a document. */
  async #getEditor(): Promise<EditorController | undefined> {
    await this.updateComplete;
    await loadFeature(this, 'editor');
    return getFeatureController<EditorController>(this, 'editor');
  }

  /** Loads the editing code; a failure shows the retry message. */
  async #loadEditor(): Promise<void> {
    this.hasFailed = false;
    this.hasFailed = !(await loadFeature(this, 'editor'));
  }

  override updated(changed: Map<string, unknown>): void {
    super.updated(changed);
    if (changed.has('src') && this.src && !this.feature('editor'))
      void this.#loadEditor();
  }

  override render() {
    // A server has the code but no controller: it renders the shell below.
    if (getFeatureController(this, 'editor'))
      return renderFeature(this, 'editor', []);
    const locale = resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this, 'lang'),
    );
    const text = (key: string) => lookupMessage(key, locale);
    if (this.hasFailed)
      return html`<div class="message" part="error" role="alert">
        ${text('imageEditorToolFailed')}<br />
        <button type="button" @click=${this.#loadEditor}>
          ${text('imageEditorRetry')}
        </button>
      </div>`;
    // The empty bar holds the place of the toolbar, so nothing jumps.
    return this.src
      ? html`<div class="bar" aria-hidden="true"></div>
          <div class="message" part="status" role="status">
            ${text('imageEditorLoading')}
          </div>`
      : html`<div class="message" part="status">
          <slot name="empty">${text('imageEditorEmpty')}</slot>
        </div>`;
  }
}

defineWarElement('image-editor', WarImageEditor);

declare global {
  interface HTMLElementTagNameMap {
    'war-image-editor': WarImageEditor;
  }
}
