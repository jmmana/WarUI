import type { WarResultPageDetailsDetail } from './result-page-types.js';
import { getResultPageHost } from './result-page-host.js';
import { ResultPageBaseState } from './result-page-base-state.js';
import { loadFeature } from '../../base/features.js';
import type * as Actions from './features/actions.js';
import type * as CopyableCode from './features/copyable-code.js';
import type { WarResultPage } from './war-result-page.js';

/** Reset, details toggle, copy and action handling of the result page. */
export abstract class ResultPageBaseActions extends ResultPageBaseState {
  /**
   * Restores every property to its default, for reusing one element across outcomes.
   * @exception sync-public-contract: callers read the result on the next line, so it cannot wait for a lazy module.
   */
  reset(): void {
    const host = getResultPageHost(this);
    host.defaults();
  }


  /**
   * Opens, closes or flips the details section.
   * @exception sync-public-contract: callers read `detailsExpanded` and count events right after the call, so it cannot wait for a lazy module.
   */
  toggleDetails(expanded = !getResultPageHost(this).detailsExpanded): void {
    const host = getResultPageHost(this);
    if (expanded === host.detailsExpanded) return;
    host.detailsExpanded = expanded;
    this.emit<WarResultPageDetailsDetail>('details-toggle', { expanded });
  }


  /** Activates an action by id or position, exactly like a click. Returns false when it cannot run. */
  async triggerAction(idOrIndex: string | number): Promise<boolean> {
    return (
      (await loadFeature<typeof Actions>(this, 'actions'))?.handleActionTrigger(this as unknown as WarResultPage, idOrIndex) ?? false
    );
  }


  /** Copies the reference code with the Clipboard API of the owning window. */
  async copyCode(): Promise<boolean> {
    return (
      (await loadFeature<typeof CopyableCode>(this, 'copyableCode'))?.handleCodeCopy(this as unknown as WarResultPage) ?? false
    );
  }


  /**
   * Moves focus to the title.
   * @exception sync-public-contract: focus moves when the call returns, so it cannot wait for a lazy module.
   */
  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('.heading')?.focus(options);
  }
}
