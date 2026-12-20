import {
  finish,
  read,
  serialize,
  resolve,
  readElement,
  readFunction,
  readValues,
} from './copy-read-source.js';
import type {
  WarCopyFormat,
  Later,
  Finished,
  WarCopySource,
  Target,
  WarCopyContext,
  Plan,
  WarCopySuccessDetail,
} from './copy-button-types.js';
import { getCopyButtonHost } from './copy-button-host.js';
import {
  readUrl,
  readSelection,
  cleanCode,
  imageBlob,
} from './copy-read-page-source.js';
import { write, legacyCopy, handleClick } from './copy-write-clipboard.js';
import { plan } from './copy-plan.js';
import {
  handleItemClick,
  hasSlotContent,
  updated,
  handleManualKey,
  handleManualCopy,
  reasonText,
  side,
  testId,
  stateMessage,
} from './copy-manual-fallback.js';
import type { NormalizedCopyItem } from './copy-security.js';
import type { PropertyValues } from 'lit';
import type { WarCopyTooltipPlacement } from './copy-layout.js';
import { CopyPipelineBase } from './copy-button-base-pipeline.js';

/** Holds the reading of sources and the clipboard writing of the copy button. */
export class CopyClipboardBase extends CopyPipelineBase {
  /** Cleans, sanitises, transforms and validates one raw string. */
  protected finish(
    raw: string,
    fmt: WarCopyFormat = this.format,
    alreadySummarized = false,
  ): Later<Finished> {
    return finish(getCopyButtonHost(this), raw, fmt, alreadySummarized);
  }

  protected read(): { raw: Later<string>; source: WarCopySource } {
    return read(getCopyButtonHost(this));
  }

  protected serialize(rows: readonly unknown[][]): string {
    return serialize(getCopyButtonHost(this), rows);
  }

  protected resolve(source: Target): Element {
    return resolve(getCopyButtonHost(this), source);
  }

  protected readElement(
    element: Element,
    rich: boolean,
    tabular: boolean,
  ): string {
    return readElement(getCopyButtonHost(this), element, rich, tabular);
  }

  protected readFunction(
    getValue: (context: WarCopyContext) => Later<string>,
  ): Promise<string> {
    return readFunction(getCopyButtonHost(this), getValue);
  }

  protected readValues(): string {
    return readValues(getCopyButtonHost(this));
  }

  protected readUrl(): string {
    return readUrl(getCopyButtonHost(this));
  }

  /** Selection inside `for` (or anywhere). Iframes use their own window. */
  protected readSelection(): string {
    return readSelection(getCopyButtonHost(this));
  }

  /** Remove a literal line prefix (shell prompts) and optionally trim. */
  protected cleanCode(text: string): string {
    return cleanCode(getCopyButtonHost(this), text);
  }

  protected imageBlob(element: Element): Promise<Blob> {
    return imageBlob(getCopyButtonHost(this), element);
  }

  /** The clipboard is called before the first `await` so the user gesture survives. */
  protected write(
    plan: Plan,
  ): Promise<Pick<WarCopySuccessDetail, 'method' | 'degraded'>> {
    return write(getCopyButtonHost(this), plan);
  }

  /**
   * Selection-based fallback: plain text only, via an off-screen textarea.
   * Restores focus (without scrolling) and existing selection ranges safely.
   */
  protected legacyCopy(text: string): boolean {
    return legacyCopy(getCopyButtonHost(this), text);
  }

  protected readonly handleClick = (event: MouseEvent): void =>
    handleClick(getCopyButtonHost(this), event);

  protected readonly handleItemClick = (
    entry: NormalizedCopyItem,
    event: MouseEvent,
  ): void => handleItemClick(getCopyButtonHost(this), entry, event);

  protected readonly refreshSlot = (): void => this.requestUpdate();

  protected hasSlotContent(name: string): boolean {
    return hasSlotContent(getCopyButtonHost(this), name);
  }

  override updated(changed: PropertyValues): void {
    updated(getCopyButtonHost(this), changed);
  }

  protected readonly handleManualKey = (event: KeyboardEvent): void =>
    handleManualKey(getCopyButtonHost(this), event);

  protected readonly handleManualBlur = (): void => this.expireFeedback();

  /** The user copied from the prompt: that counts as a successful copy. */
  protected readonly handleManualCopy = (): void =>
    handleManualCopy(getCopyButtonHost(this));

  protected get reasonText(): string {
    return reasonText(getCopyButtonHost(this));
  }

  protected get side(): WarCopyTooltipPlacement {
    return side(getCopyButtonHost(this));
  }

  protected testId(part: string): string | undefined {
    return testId(getCopyButtonHost(this), part);
  }

  protected get stateMessage(): string {
    return stateMessage(getCopyButtonHost(this));
  }
}
