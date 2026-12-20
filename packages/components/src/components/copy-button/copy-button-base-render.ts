import {
  renderPop,
  renderCountdown,
  renderItemList,
  toggleDiagnostics,
} from './copy-render-parts.js';
import { getCopyButtonHost } from './copy-button-host.js';
import { render } from './copy-button-render.js';
import { CopyClipboardBase } from './copy-button-base-clipboard.js';

/** Holds the render, pop, countdown, item list and diagnostics toggle of the copy button. */
export class CopyRenderBase extends CopyClipboardBase {
  protected renderPop(name: string, hasTooltipSlot = false) {
    return renderPop(getCopyButtonHost(this), name, hasTooltipSlot);
  }

  protected renderCountdown() {
    return renderCountdown(getCopyButtonHost(this));
  }

  protected renderItemList() {
    return renderItemList(getCopyButtonHost(this));
  }

  protected readonly toggleDiagnostics = (): void =>
    toggleDiagnostics(getCopyButtonHost(this));

  override render() {
    return render(getCopyButtonHost(this));
  }
}
