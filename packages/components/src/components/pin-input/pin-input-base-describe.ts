import { type PinInputKey, PIN_INPUT_KEYMAP, describePinInput, summarizePinInputChanges } from './pin-input-a11y.js';
import 'lit/directives/live.js';
import { getPinInputHost } from './pin-input-host.js';
import { PinInputBaseHandlers } from './pin-input-base-handlers.js';
import { getFeatureController } from '../../base/features.js';
import type { LiveRegionController } from '../../controllers/live-region.js';

/** Descriptions, change log and clipboard of the pin input. */
export abstract class PinInputBaseDescribe extends PinInputBaseHandlers {
  /** Keys the component handles, for help screens. */
  get keymap(): readonly PinInputKey[] {
    return PIN_INPUT_KEYMAP;
  }


  /** Text form of the current state; never contains the code. */
  describe(): string {
    const host = getPinInputHost(this);
    return describePinInput({
      length: host.count,
      filled: host.chars.length,
      masked: host.masked,
      state: host.state,
    });
  }


  /** Summary of what changed since the component was created. */
  describeChanges(): string {
    const host = getPinInputHost(this);
    return summarizePinInputChanges(host.changeLog);
  }


  private idText(ids: string | null): string {
    const root = this.getRootNode() as Document | ShadowRoot;
    return (ids ?? '')
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => root.getElementById?.(id)?.textContent?.trim() ?? '')
      .filter(Boolean)
      .join(' ');
  }


  private get accessibleName(): string {
    const host = getPinInputHost(this);
    return (
      this.idText(host.labelledBy) ||
      host.hostLabel?.trim() ||
      host.label.trim() ||
      host.t('pinCode')
    );
  }


  private updateChangeLog(): void {
    const host = getPinInputHost(this);
    const entry = { filled: host.chars.length, state: host.state };
    const last = host.changeLog[host.changeLog.length - 1];
    if (last && last.filled === entry.filled && last.state === entry.state)
      return;
    host.changeLog = [...host.changeLog.slice(-49), entry];
    if (last && host.announce === 'all') getFeatureController<LiveRegionController>(
        this,
        'announce',
      )?.announce(this.describe());
  }


  private pasteFromClipboard = async (): Promise<void> => {
    const host = getPinInputHost(this);
    const text = await navigator.clipboard?.readText().catch(() => '');
    if (text && !host.locked) host.setCode(text);
  };
}
