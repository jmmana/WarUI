import { type PropertyValues } from 'lit';
import { SpinnerBaseStagePersistence } from './spinner-base-stage-persistence.js';
import { getSpinnerHost } from './spinner-host.js';
import { announces,deepActiveElement,handleCancel,handleKeydown,listenForEscape,syncAnnounce,syncFocus,syncStallTimer } from './spinner-stall-cancel-focus.js';

export class SpinnerBaseStallCancelFocus extends SpinnerBaseStagePersistence {
  /** Emits `war-spinner-stall` once if `spinning` remains active past `stallTimeoutMs` without progress. */
  private syncStallTimer(changed?: PropertyValues): void { syncStallTimer(getSpinnerHost(this), changed); }

  private readonly handleCancel = (): void => handleCancel(getSpinnerHost(this));

  private readonly handleKeydown = (event: KeyboardEvent): void => handleKeydown(getSpinnerHost(this), event);

  /** Listens for `Escape` on the document while the cancel button is visible. */
  private listenForEscape(enabled: boolean): void { listenForEscape(getSpinnerHost(this), enabled); }

  private deepActiveElement(doc: Document): HTMLElement | undefined { return deepActiveElement(getSpinnerHost(this), doc); }

  /** Remembers the focused element when the spinner shows and gives focus back after a cancel. */
  private syncFocus(changed: PropertyValues): void { syncFocus(getSpinnerHost(this), changed); }

  private get announces(): boolean { return announces(getSpinnerHost(this)); }

  /** Speaks the start text, the 25/50/75% milestones and the completion text through the live region. */
  private syncAnnounce(): void { syncAnnounce(getSpinnerHost(this)); }
}
