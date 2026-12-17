import { handleAddAttachments } from './text-area-attachments-add.js';
import { getTextAreaHost } from './text-area-host.js';
import { setAttachmentAlt, handleRemoveAttachment, handleClearAttachments } from './text-area-attachments-edit.js';
import { handleSaveDraft, handleRestoreDraft, handleClearDraft } from './text-area-drafts.js';
import type { WarTextAreaAnnotation, WarTextAreaAnnotationReply, WarTextAreaVersion, WarTextAreaDiffResult, WarTextAreaRemoteChange, WarTextAreaResolvedMention, WarTextAreaFileEncoding, WarTextAreaLineEnding } from './text-area-collaboration-helpers.js';
import { handleAddAnnotation, handleReplyToAnnotation, resolveAnnotation, openAnnotation, handleDiff, openVersions } from './text-area-collaboration.js';
import { handleApiFeature } from './text-area-lazy-features.js';
import { resolveMentions } from './text-area-mentions.js';
import { handleRunTransform, applyTransformPreview, handleDiscardTransformPreview } from './text-area-transforms.js';
import { handleImportFile, handleExportFile, handleSend } from './text-area-import-export.js';
import { getRecentValues, handleSaveRecentValue, handleClearRecentValues } from './text-area-recent-values.js';
import { TextAreaBaseFieldApi } from './text-area-base-field-api.js';

/** Public attachment, draft, annotation, version, mention, transform, import and recent-value methods of the text area. */
export abstract class TextAreaBaseCollabApi extends TextAreaBaseFieldApi {
  /** Appends attachments (enforcing `maxFiles`, `maxImages`, `maxFileSize`, `acceptFiles`) and emits `war-text-area-attachments-change`. */
  addAttachments(files:
      | FileList
      | readonly {
          id?: string;
          name: string;
          size: number;
          type?: string;
          file?: File;
          previewUrl?: string;
          alt?: string;
          status?: 'pending' | 'uploading' | 'uploaded' | 'error';
          error?: string;
          inlineMarker?: string;
        }[]): void {
    return handleAddAttachments(getTextAreaHost(this), files);
  }

  /** Updates alternative text for an image attachment (and syncs inline marker if any). */
  setAttachmentAlt(id: string, alt: string): boolean {
    return setAttachmentAlt(getTextAreaHost(this), id, alt);
  }

  /** Removes a pending attachment by ID and revokes any generated preview URL. */
  removeAttachment(id: string): void {
    return handleRemoveAttachment(getTextAreaHost(this), id);
  }

  /** Clears all pending attachments and revokes generated preview URLs. */
  clearAttachments(): void {
    return handleClearAttachments(getTextAreaHost(this));
  }

  /** Saves the current text as a local draft immediately. */
  saveDraft(): Promise<boolean> {
    return handleSaveDraft(getTextAreaHost(this));
  }

  /** Restores a stored or conflicting draft into the editor and announces once. */
  restoreDraft(): Promise<boolean> {
    return handleRestoreDraft(getTextAreaHost(this));
  }

  /** Clears any stored draft from local/custom storage and dismisses the draft bar. */
  clearDraft(): Promise<void> {
    return handleClearDraft(getTextAreaHost(this));
  }

  /** Adds a comment/annotation on the current selection or provided range. */
  addAnnotation(input: {
    start?: number;
    end?: number;
    body: string;
    author?: string;
    id?: string;
  }): Promise<WarTextAreaAnnotation | undefined> {
    return handleAddAnnotation(getTextAreaHost(this), input);
  }

  /** Adds a reply to an existing annotation thread. */
  replyToAnnotation(id: string, body: string, author?: string): WarTextAreaAnnotationReply | undefined {
    return handleReplyToAnnotation(getTextAreaHost(this), id, body, author);
  }

  /** Marks an annotation thread resolved or reopened. */
  resolveAnnotation(id: string, resolved = true): boolean {
    return resolveAnnotation(getTextAreaHost(this), id, resolved);
  }

  /** Opens or closes an annotation thread by ID. */
  openAnnotation(id: string | null): void {
    return openAnnotation(getTextAreaHost(this), id);
  }

  /** Saves a revision snapshot locally, enforcing `maxVersions`. */
  async saveVersion(label?: string, author?: string): Promise<WarTextAreaVersion> {
    return (await handleApiFeature(getTextAreaHost(this))).createVersion(this, label, author);
  }

  /** Computes a local diff between two versions or raw text strings. */
  diff(fromValueOrVersionId?: string, toValueOrVersionId?: string): WarTextAreaDiffResult {
    return handleDiff(getTextAreaHost(this), fromValueOrVersionId, toValueOrVersionId);
  }

  /** Restores a previously saved revision version by ID. */
  async restoreVersion(versionId: string): Promise<boolean> {
    return (await handleApiFeature(getTextAreaHost(this))).restoreVersion(this, versionId);
  }

  /** Opens the revision history and diff panel. */
  openVersions(): void {
    return openVersions(getTextAreaHost(this));
  }

  /** Closes the revision history and diff panel. */
  closeVersions(): void {
    const host = getTextAreaHost(this);
    host.versionsOpen = false;
  }

  /** Applies a remote collaborator edit while keeping the local caret stable. */
  async applyRemoteChange(change: WarTextAreaRemoteChange): Promise<boolean> {
    return (await handleApiFeature(getTextAreaHost(this))).applyRemoteChange(this, change);
  }

  /** Resolves all mentions present in the text into stable IDs and display metadata. */
  resolveMentions(): readonly WarTextAreaResolvedMention[] {
    return resolveMentions(getTextAreaHost(this));
  }

  /** Returns unique stable IDs of mentions currently present in the text. */
  getMentionIds(): readonly string[] {
    return this.resolveMentions().map((m) => m.id);
  }

  /** Invokes the host-supplied transform/translate hook and opens a preview with undo support. */
  runTransform(options?: {
    action?: string;
    targetLanguage?: string;
  }): Promise<boolean> {
    return handleRunTransform(getTextAreaHost(this), options);
  }

  /** Applies the active transform preview text and supports undo via `undo()`. */
  applyTransformPreview(): boolean {
    return applyTransformPreview(getTextAreaHost(this));
  }

  /** Discards the active transform preview without altering text. */
  discardTransformPreview(): void {
    return handleDiscardTransformPreview(getTextAreaHost(this));
  }

  /** Imports text from a local File with encoding and line-ending options, warning on large files. */
  importFile(file: File, options?: {
      encoding?: WarTextAreaFileEncoding;
      lineEnding?: WarTextAreaLineEnding | 'preserve';
      mode?: 'replace' | 'insert';
    }): Promise<{ ok: boolean; text?: string; warning?: string; error?: string }> {
    return handleImportFile(getTextAreaHost(this), file, options);
  }

  /** Exports current text as a local file download with encoding and line-ending options. */
  exportFile(options?: {
    fileName?: string;
    encoding?: WarTextAreaFileEncoding;
    lineEnding?: WarTextAreaLineEnding;
    mimeType?: string;
  }): Promise<{
    ok: boolean;
    fileName: string;
    encoding: WarTextAreaFileEncoding;
    lineEnding: WarTextAreaLineEnding;
    size: number;
    content: string;
    error?: string;
  }> {
    return handleExportFile(getTextAreaHost(this), options);
  }

  /** Returns the current per-field list of recent values. */
  getRecentValues(): readonly string[] {
    return getRecentValues(getTextAreaHost(this));
  }

  /** Saves a value into the per-field recent values list when enabled and not sensitive. */
  saveRecentValue(value = getTextAreaHost(this).value): void {
    const host = getTextAreaHost(this);
    return handleSaveRecentValue(getTextAreaHost(this), value);
  }

  /** Clears per-field recent values from local storage and state. */
  clearRecentValues(): void {
    return handleClearRecentValues(getTextAreaHost(this));
  }

  /** Opens the per-field recent values menu. */
  openRecentValuesMenu(): void {
    const host = getTextAreaHost(this);
    if (host.recentValues === false) return;
    host.recentValuesOpen = true;
  }

  /** Closes the per-field recent values menu. */
  closeRecentValuesMenu(): void {
    const host = getTextAreaHost(this);
    host.recentValuesOpen = false;
  }

  /** Returns the documented lifecycle event order for user edits and validation. */
  async getEventOrderReference(): Promise<readonly string[]> {
    return (await handleApiFeature(getTextAreaHost(this))).getEventOrderReference();
  }

  /** Emits a chat or email send event and clears the draft when `clearOnSend` is enabled. */
  send(trigger: 'enter' | 'shortcut' | 'button' | 'method' = 'method'): boolean {
    return handleSend(getTextAreaHost(this), trigger);
  }
}
