import { WarElement } from '../../base/war-element.js';
import { resolveAnchor,resolveButton,resolvedButtonLabelMode,resolvedButtonLoadingText,setPositioned,syncButton,trackRect } from './spinner-button-anchor.js';
import { getSpinnerHost } from './spinner-host.js';

export class SpinnerBaseButtonAnchor extends WarElement {
  /** A static container becomes `position: relative` so the layer can fill it; the inline style is restored afterwards. */
  private setPositioned(element: HTMLElement | undefined): void { setPositioned(getSpinnerHost(this), element); }

  /** Keeps a layer for a container elsewhere on the page aligned during scroll and resize. */
  private trackRect(container: Element | undefined): void { trackRect(getSpinnerHost(this), container); }

  private resolveButton(): HTMLElement | undefined { return resolveButton(getSpinnerHost(this)); }

  private get resolvedButtonLabelMode(): 'keep' | 'hide' | 'replace' { return resolvedButtonLabelMode(getSpinnerHost(this)); }

  private get resolvedButtonLoadingText(): string { return resolvedButtonLoadingText(getSpinnerHost(this)); }

  private syncButton(): void { syncButton(getSpinnerHost(this)); }

  private resolveAnchor(): Element | undefined { return resolveAnchor(getSpinnerHost(this)); }
}
