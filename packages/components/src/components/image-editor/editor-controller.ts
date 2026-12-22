/** The behaviour of one editor: its image, its edits and its active tool. */
import { resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import {
  cropRegion,
  frameSize,
  parseRatio,
  ratioRect,
} from '@warlockcode/warui-core/image-editor/geometry';
import { en } from '@warlockcode/warui-core/i18n/messages/image-editor';
import {
  createEditState,
  parseEditState,
  type ImageEditState,
} from '@warlockcode/warui-core/image-editor/state';
import {
  featureModule,
  loadFeature,
  type WarFeatureController,
} from '../../base/features.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { lookupMessage, registerMessages } from '../../base/messages.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import { EditHistory } from './editor-history.js';
import { ImageLoadError, loadImage, type LoadedImage } from './editor-load.js';
import { EditorStage } from './editor-stage.js';
import type {
  WarImageEditorErrorCode,
  WarImageEditorExportOptions,
  WarImageEditorSource,
  WarImageEditorTool,
} from './image-editor-types.js';
import type { ToolModule } from './tool-module.js';
import type { WarImageEditor } from './war-image-editor.js';

registerMessages('image-editor', 'en', en);

const ERRORS: Record<WarImageEditorErrorCode, string> = {
  load: 'imageEditorErrorLoad',
  tainted: 'imageEditorErrorTainted',
  decode: 'imageEditorErrorDecode',
  'file-size': 'imageEditorErrorFileSize',
  pixels: 'imageEditorErrorPixels',
  export: 'imageEditorErrorExport',
};

export class EditorController implements WarFeatureController {
  image: LoadedImage | null = null;
  state: ImageEditState = createEditState();
  /** The state while a gesture is in progress; not yet in the history. */
  draft: ImageEditState | null = null;
  history = new EditHistory((state) => this.#apply(state));
  error: WarImageEditorErrorCode | null = null;
  loading = false;
  selected: string | null = null;
  failedTool = '';
  readonly stage: EditorStage;
  readonly live: LiveRegionController;
  #source: WarImageEditorSource = '';
  #opening: Promise<boolean> = Promise.resolve(false);
  #restored: unknown = null;
  #tool = '';
  #aspect = 'free';

  constructor(readonly host: WarImageEditor) {
    this.stage = new EditorStage(this);
    this.live = new LiveRegionController(host);
  }

  hostDisconnected(): void {
    this.stage.disconnect();
  }

  hostConnected(): void {
    this.host.requestUpdate();
  }

  willUpdate(): void {
    const { src, editState, tool } = this.host;
    if (src !== this.#source) void this.open(src);
    if (editState !== this.#restored) {
      this.#restored = editState;
      if (this.image && editState) this.setState(editState);
    }
    if (tool !== this.#tool) {
      this.#tool = tool;
      void this.#loadTool(tool);
    }
    if (this.image && this.host.aspect !== this.#aspect) this.#applyAspect();
  }

  updated(): void {
    this.stage.connect();
    this.stage.schedule();
  }

  get current(): ImageEditState {
    return this.draft ?? this.state;
  }

  /** The loaded code of the open tool. */
  get toolModule(): ToolModule | undefined {
    const { tool } = this.host;
    return tool ? featureModule<ToolModule>(this.host, tool) : undefined;
  }

  get locale(): string {
    return resolveLocale(
      WarUIConfig.get().locale,
      closestAttribute(this.host, 'lang'),
    );
  }

  /** A text of the editor in the current language. */
  text(key: string, values: Record<string, string | number> = {}): string {
    return lookupMessage(key, this.locale, values);
  }

  announce(key: string, values: Record<string, string | number> = {}): void {
    this.live.announce(this.text(key, values));
  }

  errorText(code: WarImageEditorErrorCode): string {
    return this.text(ERRORS[code]);
  }

  /** Reports a failure on screen and as an event. */
  fail(code: WarImageEditorErrorCode): void {
    this.error = code;
    const message = this.errorText(code);
    this.emit('war-error', { code, message });
    this.host.requestUpdate();
  }

  /** Opens a source; a newer call wins over one still loading. */
  open(source: WarImageEditorSource): Promise<boolean> {
    if (source === this.#source) return this.#opening;
    this.#source = source;
    this.#opening = this.#open(source);
    return this.#opening;
  }

  async #open(source: WarImageEditorSource): Promise<boolean> {
    this.image = null;
    this.error = null;
    this.loading = Boolean(source);
    this.state = createEditState();
    this.draft = this.selected = null;
    this.history = new EditHistory((state) => this.#apply(state));
    this.host.requestUpdate();
    if (!source) return false;
    try {
      const image = await loadImage(source, this.host);
      if (source !== this.#source) return false;
      this.#applyImage(image);
      return true;
    } catch (error) {
      if (source !== this.#source) return false;
      this.loading = false;
      this.fail(error instanceof ImageLoadError ? error.code : 'decode');
      return false;
    }
  }

  #applyImage(image: LoadedImage): void {
    this.image = image;
    this.loading = false;
    this.stage.open(image);
    const restored = parseEditState(this.host.editState);
    this.#restored = this.host.editState;
    if (restored) this.state = restored;
    this.#aspect = this.host.aspect;
    const crop = restored ? null : this.#computeRatioCrop();
    if (crop) this.state = { ...this.state, crop };
    const detail = { width: image.width, height: image.height };
    this.announce('imageEditorLoaded', detail);
    this.emit('war-load', detail);
    this.host.requestUpdate();
  }

  /** The centred crop of the ratio asked for; `null` when it is free. */
  #computeRatioCrop() {
    const frame = frameSize(this.image!, this.state.rotate);
    const ratio = parseRatio(this.host.aspect, frame);
    return ratio ? ratioRect(frame, ratio) : null;
  }

  #applyAspect(): void {
    this.#aspect = this.host.aspect;
    const crop = this.#computeRatioCrop();
    if (crop) this.commit({ ...this.state, crop }, 'Crop');
  }

  async #loadTool(tool: WarImageEditorTool | ''): Promise<void> {
    this.failedTool = '';
    this.selected = null;
    this.draft = null;
    this.stage.reset();
    this.host.requestUpdate();
    if (!tool) return;
    const module = await loadFeature(this.host, tool);
    if (!module) this.failedTool = tool;
    this.host.requestUpdate();
  }

  /** The user chose a tool; choosing it again closes it. */
  chooseTool(tool: WarImageEditorTool): void {
    const next = this.host.tool === tool ? '' : tool;
    this.host.tool = next;
    this.emit('war-tool-change', { tool: next });
  }

  retryTool(): void {
    void this.#loadTool(this.host.tool);
  }

  /** Shows a change without recording it, during a gesture. */
  preview(next: ImageEditState): void {
    this.draft = next;
    this.host.requestUpdate();
  }

  /** Records a change; `change` names it, such as `Crop`. */
  commit(next: ImageEditState, change: string, mergeKey?: string): void {
    this.draft = null;
    if (next === this.state) return this.host.requestUpdate();
    this.history.push(this.state, next, `imageEditorChange${change}`, mergeKey);
    this.#emitChange();
  }

  #apply(state: ImageEditState): void {
    this.state = state;
    this.draft = null;
    if (!state.annotations.some((a) => a.id === this.selected))
      this.selected = null;
    this.host.requestUpdate();
  }

  #emitChange(): void {
    this.emit('war-change', {
      state: structuredClone(this.state),
      canUndo: this.history.canUndo,
      canRedo: this.history.canRedo,
    });
  }

  emit(type: string, detail: unknown): void {
    this.host.dispatchEvent(
      new CustomEvent(type, { detail, bubbles: true, composed: true }),
    );
  }

  undo(): void {
    const label = this.history.undo();
    if (!label) return;
    this.#emitChange();
    this.announce('imageEditorUndone', { name: this.text(label) });
  }

  redo(): void {
    const label = this.history.redo();
    if (!label) return;
    this.#emitChange();
    this.announce('imageEditorRedone', { name: this.text(label) });
  }

  reset(): void {
    if (!this.image) return;
    this.commit(createEditState(), 'Reset');
    this.announce('imageEditorChangeReset');
  }

  getState(): ImageEditState | null {
    return this.image ? structuredClone(this.state) : null;
  }

  setState(state: unknown): boolean {
    const parsed = parseEditState(state);
    if (!parsed || !this.image) return false;
    this.commit(parsed, 'State');
    return true;
  }

  /** The kept region of the frame, in frame pixels. */
  get region() {
    return cropRegion(this.image!, this.current);
  }

  async export(options: WarImageEditorExportOptions): Promise<Blob> {
    await this.#opening;
    const module = await loadFeature<typeof import('./features/export.js')>(
      this.host,
      'export',
    );
    if (!module) throw new Error(this.text('imageEditorToolFailed'));
    return (await module.exportImage(this, options)).blob;
  }
}
