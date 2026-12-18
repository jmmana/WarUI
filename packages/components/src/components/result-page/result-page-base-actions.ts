import type { WarResultPageDetailsDetail, WarResultPageCopyDetail, WarResultPageAction, WarResultPageActionDetail } from './result-page-types.js';
import { text } from './result-page-format.js';
import { getResultPageHost } from './result-page-host.js';
import { ResultPageBaseState } from './result-page-base-state.js';

/** Reset, details toggle, copy and action handling of the result page. */
export abstract class ResultPageBaseActions extends ResultPageBaseState {
  /** Restores every property to its default, for reusing one element across outcomes. */
  reset(): void {
    const host = getResultPageHost(this);
    host.defaults();
  }


  /** Opens, closes or flips the details section. */
  toggleDetails(expanded = !getResultPageHost(this).detailsExpanded): void {
    const host = getResultPageHost(this);
    if (expanded === host.detailsExpanded) return;
    host.detailsExpanded = expanded;
    this.emit<WarResultPageDetailsDetail>('details-toggle', { expanded });
  }


  /** Activates an action by id or position, exactly like a click. Returns false when it cannot run. */
  async triggerAction(idOrIndex: string | number): Promise<boolean> {
    const host = getResultPageHost(this);
    await this.updateComplete;
    const list = host.actionList;
    const index =
      typeof idOrIndex === 'number'
        ? idOrIndex
        : list.findIndex((action) => action.id === idOrIndex);
    const action = list[index];
    if (!action || action.disabled || action.loading) return false;
    this.renderRoot
      .querySelector<HTMLElement>(`[data-war-action-index="${index}"]`)
      ?.click();
    return true;
  }


  /** Copies the reference code with the Clipboard API of the owning window. */
  async copyCode(): Promise<boolean> {
    const host = getResultPageHost(this);
    const code = text(host.code) || host.presetConfig?.code || '';
    let copied = false;
    try {
      const clipboard = this.ownerDocument.defaultView?.navigator.clipboard;
      if (code && clipboard) {
        await clipboard.writeText(code);
        copied = true;
      }
    } catch {
      copied = false;
    }
    host.copied = copied;
    this.emit<WarResultPageCopyDetail>('code-copy', { code, copied });
    return copied;
  }


  /** Moves focus to the title. */
  override focus(options?: FocusOptions): void {
    this.renderRoot.querySelector<HTMLElement>('.heading')?.focus(options);
  }


  private onAction(
    event: Event,
    action: WarResultPageAction & { id: string },
    index: number,
  ): void {
    if (action.disabled || action.loading) {
      event.preventDefault();
      return;
    }
    const proceed = this.emit<WarResultPageActionDetail>(
      'action',
      {
        id: action.id,
        index,
        label: action.label,
        payload: action.payload,
      },
      { cancelable: true },
    );
    if (!proceed) event.preventDefault();
  }
}
