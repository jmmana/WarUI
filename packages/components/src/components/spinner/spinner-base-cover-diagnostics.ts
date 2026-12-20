import { SpinnerBaseButtonAnchor } from './spinner-base-button-anchor.js';
import { coveredElements,releaseCover,resolveContainer,setBusy,syncCover,usesRect,warnLowContrast,warnUsage } from './spinner-cover-diagnostics.js';
import { getSpinnerHost } from './spinner-host.js';
import type { LayerMode } from './spinner-types.js';

export class SpinnerBaseCoverDiagnostics extends SpinnerBaseButtonAnchor {
  private warnUsage(): void { warnUsage(getSpinnerHost(this)); }

  private warnLowContrast(once: (key: string, message: string) => void): void { warnLowContrast(getSpinnerHost(this), once); }

  /** The element a layer covers: the viewport body, this wrapper, or `target` / the parent. */
  private resolveContainer(mode: LayerMode): Element | undefined { return resolveContainer(getSpinnerHost(this), mode); }

  private get usesRect(): boolean { return usesRect(getSpinnerHost(this)); }

  private coveredElements(mode: LayerMode, container: Element | undefined): Element[] { return coveredElements(getSpinnerHost(this), mode, container); }

  /** Marks the covered region busy, makes it inert while blocking and keeps the layer aligned to its container. */
  private syncCover(): void { syncCover(getSpinnerHost(this)); }

  private releaseCover(restoreFocus = true): void { releaseCover(getSpinnerHost(this), restoreFocus); }

  private setBusy(element: Element | undefined): void { setBusy(getSpinnerHost(this), element); }
}
