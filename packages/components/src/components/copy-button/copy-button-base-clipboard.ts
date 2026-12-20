import { getFinish, getValue, resolve } from './copy-read-source.js';
import type { WarCopyFormat, Later, Finished, WarCopySource, Target, Plan, WarCopySuccessDetail } from './copy-button-types.js';
import { getCopyButtonHost } from './copy-button-host.js';
import { setValue, handleClick } from './copy-write-clipboard.js';
import { handleItemClick, updated, handleManualKey, handleManualCopy } from './copy-manual-fallback.js';
import type { NormalizedCopyItem } from './copy-security.js';
import type { PropertyValues } from 'lit';
import { CopyPipelineBase } from './copy-button-base-pipeline.js';
import { handleFeedbackExpire } from './copy-feedback-state.js';

/** Holds the reading of sources and the clipboard writing of the copy button. */
export class CopyClipboardBase extends CopyPipelineBase {
  /** Cleans, sanitises, transforms and validates one raw string. */
  protected finish(
    raw: string,
    fmt: WarCopyFormat = this.format,
    alreadySummarized = false,
  ): Later<Finished> {
    return getFinish(getCopyButtonHost(this), raw, fmt, alreadySummarized);
  }

  protected read(): { raw: Later<string>; source: WarCopySource } {
    return getValue(getCopyButtonHost(this));
  }

  protected resolve(source: Target): Element {
    return resolve(getCopyButtonHost(this), source);
  }

  /** The clipboard is called before the first `await` so the user gesture survives. */
  protected write(
    plan: Plan,
  ): Promise<Pick<WarCopySuccessDetail, 'method' | 'degraded'>> {
    return setValue(getCopyButtonHost(this), plan);
  }

  protected readonly handleClick = (event: MouseEvent): void =>
    handleClick(getCopyButtonHost(this), event);

  protected readonly handleItemClick = (
    entry: NormalizedCopyItem,
    event: MouseEvent,
  ): void => handleItemClick(getCopyButtonHost(this), entry, event);

  protected readonly refreshSlot = (): void => this.requestUpdate();

  override updated(changed: PropertyValues): void {
    updated(getCopyButtonHost(this), changed);
  }

  protected readonly handleManualKey = (event: KeyboardEvent): void =>
    handleManualKey(getCopyButtonHost(this), event);

  protected readonly handleManualBlur = (): void => handleFeedbackExpire(getCopyButtonHost(this));

  /** The user copied from the prompt: that counts as a successful copy. */
  protected readonly handleManualCopy = (): void =>
    handleManualCopy(getCopyButtonHost(this));
}
