import type * as PageInput from './features/page-input.js';
import { shared } from './file-uploader-shared.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { t, setMessages, exportTokens, displayName, report, getDiagnostics, whenIdle, updated, firstUpdated } from './file-uploader-lifecycle.js';
import { getFileUploaderHost } from './file-uploader-host.js';
import type { WarFileUploaderItem, WarFileUploaderDiagnostics } from './file-uploader-types.js';
import { urlFor, pruneUrls, release, open, closeDialog, edit } from './file-uploader-media.js';
import { loadFeature } from '../../base/features.js';
import type * as Dialogs from './features/dialogs.js';
import { addInBatches, readable, metadataOf, download } from './file-uploader-items.js';
import type { WarFileUploaderMetadata, WarFileUploaderImageOps } from './processing.js';
import type { WarFileUploaderDialog } from './dialogs.js';
import type { WarFileUploaderCaptureKind } from './capture.js';
import { restoreBackground, backgroundRow } from './file-uploader-queue-control.js';
import { validity, checkValidity, reportValidity, value, setValue } from './file-uploader-validation.js';
import { focus, focusFirstError, onListKey } from './file-uploader-interaction.js';
import { WarElement } from '../../base/war-element.js';

/** Behavior group 1 of the file-uploader. */
export class FileUploaderBaseBehavior1 extends WarElement {
  protected readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  protected readonly i18n = new LocalizeController(this);

  /** Message lookup: overrides, then built-ins, then the pseudo-locale. */
  protected t(key: string, params: Record<string, string> = {}): string { return t(getFileUploaderHost(this), key, params); }

  /** Replaces texts at run time. */
  setMessages(messages: Record<string, string>): void { setMessages(getFileUploaderHost(this), messages); }

  /** Style tokens this component reads, with their current values. */
  exportTokens(): Record<string, string> { return exportTokens(getFileUploaderHost(this)); }

  protected displayName(item: WarFileUploaderItem): string { return displayName(getFileUploaderHost(this), item); }

  protected readonly runs = new Map<
    string,
    {
      ctrl: AbortController;
      offset: number;
      stop: 'pause' | 'cancel' | 'offline' | undefined;
    }
  >();

  protected problem = '';

  protected readonly undoTimers = new Map<
    string,
    ReturnType<typeof setTimeout>
  >();

  protected readonly offsets = new Map<string, number>();

  protected readonly uid = `war-file-uploader-${++shared.nextId}`;

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    const host = getFileUploaderHost(this);
    const page = () => this.feature<typeof PageInput>('pageInput');
    const paste = (event: ClipboardEvent) => page()?.handlePaste(host, event);
    // Without the code (still loading or failed) the browser would open the dropped file.
    const hold = (event: DragEvent) => {
      if (host.pageDrop && event.dataTransfer?.types.includes('Files')) event.preventDefault();
    };
    const over = (event: DragEvent) => {
      const loaded = page();
      if (loaded) loaded.handlePageDragOver(host, event);
      else if (!host.disabled) hold(event);
    };
    const drop = (event: DragEvent) => {
      const loaded = page();
      if (loaded) loaded.handlePageDrop(host, event);
      else hold(event);
    };
    const leave = (event: DragEvent) => page()?.handlePageLeave(host, event);
    this.addEventListener('paste', paste);
    doc.addEventListener('dragover', over);
    doc.addEventListener('dragleave', leave);
    doc.addEventListener('drop', drop);
    this.disposables.add(() => {
      this.removeEventListener('paste', paste);
      doc.removeEventListener('dragover', over);
      doc.removeEventListener('dragleave', leave);
      doc.removeEventListener('drop', drop);
      // A move reconnects at once; only a real removal releases resources.
      queueMicrotask(() => {
        if (!this.isConnected) this.release();
      });
    });
  }

  protected readonly objectUrls = new Map<Blob, string>();

  protected readonly errors: { source: string; message: string }[] = [];

  protected recorder: { stop(): void } | undefined;

  protected captureTicket = 0;

  protected returnFocus: HTMLElement | null = null;

  protected urlFor(file: Blob): string { return urlFor(getFileUploaderHost(this), file); }

  /** Frees object URLs that no row needs any more. */
  protected pruneUrls(): void { pruneUrls(getFileUploaderHost(this)); }

  /** Aborts uploads, stops devices and clears timers and object URLs. */
  release(): void { release(getFileUploaderHost(this)); }

  /** Runs host code so that its mistakes stay inside one row. */
  protected report(source: string, error: unknown): string { return report(getFileUploaderHost(this), source, error); }

  /** Local snapshot for bug reports. Nothing is sent anywhere. */
  getDiagnostics(): WarFileUploaderDiagnostics { return getDiagnostics(getFileUploaderHost(this)); }

  /** Resolves when no row is being checked or uploaded. */
  async whenIdle(): Promise<void> { return whenIdle(getFileUploaderHost(this)); }

  /** Adds a long list in slices and lets the page paint between them. */
  async addInBatches(files: readonly File[], size = 50): Promise<void> { return addInBatches(getFileUploaderHost(this), files, size); }

  protected readable(file: Blob): boolean { return readable(getFileUploaderHost(this), file); }

  /** EXIF and text blocks of one row. */
  async metadataOf(id: string): Promise<WarFileUploaderMetadata | undefined> { return metadataOf(getFileUploaderHost(this), id); }

  protected async open(next: WarFileUploaderDialog): Promise<void> { return open(getFileUploaderHost(this), next); }

  /** Closes the preview, editor or capture dialog. */
  closeDialog(): void { closeDialog(getFileUploaderHost(this)); }

  /** Opens the viewer on one row. */
  async preview(id: string): Promise<void> {
    const dialogs = await loadFeature<typeof Dialogs>(this, 'dialogs');
    await dialogs?.openPreview(getFileUploaderHost(this), id);
  }

  protected step(delta: number): void { this.feature<typeof Dialogs>('dialogs')?.handleDialogStep(getFileUploaderHost(this), delta); }

  /** Opens the crop, rotate and adjust editor on an image row. */
  edit(id: string): void { edit(getFileUploaderHost(this), id); }

  /** Draws an image row again with `ops` and replaces its file. */
  async applyImageOps(id: string, ops: WarFileUploaderImageOps): Promise<void> {
    const host = getFileUploaderHost(this);
    const file = host.items.find((item) => item.id === id)?.file;
    if (!file) return;
    const dialogs = await loadFeature<typeof Dialogs>(this, 'dialogs');
    await dialogs?.applyImageOps(host, id, file, ops);
  }

  /** Asks for the device and opens the capture dialog. */
  async openCapture(kind: WarFileUploaderCaptureKind): Promise<void> {
    const host = getFileUploaderHost(this);
    if (host.disabled) return;
    const dialogs = await loadFeature<typeof Dialogs>(this, 'dialogs');
    await dialogs?.openCapture(host, kind);
  }

  protected async captureAction(action: 'shot' | 'record' | 'stop' | 'retake' | 'use',): Promise<void> {
    await this.feature<typeof Dialogs>('dialogs')?.handleCaptureAction(getFileUploaderHost(this), action);
  }

  /** Reads the results of uploads that finished while the page was away. */
  async restoreBackground(): Promise<void> { return restoreBackground(getFileUploaderHost(this)); }

  protected backgroundRow(key: string, result: '' | 'success' | 'failure',): string { return backgroundRow(getFileUploaderHost(this), key, result); }

  get validity(): ValidityState | undefined { return validity(getFileUploaderHost(this)); }

  checkValidity(): boolean { return checkValidity(getFileUploaderHost(this)); }

  reportValidity(): boolean { return reportValidity(getFileUploaderHost(this)); }

  protected reported = '[]';

  /** Server ids of finished files, as submitted with a form. */
  get value(): string[] { return value(getFileUploaderHost(this)); }

  /** Assigning an empty value empties the list, as a form reset does. */
  set value(next: readonly string[] | string) { setValue(getFileUploaderHost(this), next); }

  /** Downloads or opens a stored file, following `openMode`. */
  download(id: string): void { download(getFileUploaderHost(this), id); }

  override updated(changed: Map<string, unknown>): void { updated(getFileUploaderHost(this), changed); }

  protected override firstUpdated(): void { firstUpdated(getFileUploaderHost(this)); }

  override focus(options?: FocusOptions): void { focus(getFileUploaderHost(this), options); }

  /** Moves focus to the first message about a refused file. */
  focusFirstError(): void { focusFirstError(getFileUploaderHost(this)); }

  protected readonly onListKey = (event: KeyboardEvent): void => onListKey(getFileUploaderHost(this), event);
}
