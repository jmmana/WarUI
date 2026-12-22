import type { WarTourCause } from './tour-types.js';
import { getTourHost } from './tour-host.js';
import { WarTourBaseGeometry } from './tour-base-geometry.js';

/** Keyboard, overlay and pointer handlers of the tour. */
export abstract class WarTourBaseKeyboard extends WarTourBaseGeometry {
  // ---- events --------------------------------------------------------------

  protected override get defaultKeys(): Record<string, string> {
    const rtl = this.direction === 'rtl';
    return {
      [rtl ? 'ArrowLeft' : 'ArrowRight']: 'next',
      [rtl ? 'ArrowRight' : 'ArrowLeft']: 'previous',
      Enter: 'next',
      Home: 'first',
      End: 'last',
      Escape: 'close',
    };
  }
  /** Runs the tour action bound to a pressed key. */
  private onKey = (event: KeyboardEvent): void => {
    const from = event.composedPath()[0] as HTMLElement;
    const action = this.keys[event.key];
    if (!action) return;
    if (
      action !== 'close' &&
      from.matches?.('input, select, textarea, button, a')
    )
      return;
    event.preventDefault();
    event.stopPropagation();
    if (action === 'next') this.next('keyboard');
    else if (action === 'previous') this.previous('keyboard');
    else if (action === 'first') this.goTo(this.visibleSteps[0]!, 'keyboard');
    else if (action === 'last')
      this.goTo(this.visibleSteps.at(-1)!, 'keyboard');
    else if (action === 'close' && this.closeOnEsc)
      this.requestClose('keyboard');
  };
  private requestClose(cause: WarTourCause): void {
    const host = getTourHost(this);
    if (this.confirmClose && !host.confirming) {
      host.confirming = true;
      this.requestUpdate();
    } else this.stop('closed', cause);
  }
  private onOverlay = (): void => {
    if (this.overlayClick === 'close') this.requestClose('overlay');
    else if (this.overlayClick === 'next') this.next('overlay');
  };
  private onDocumentKey = (event: KeyboardEvent): void => {
    if (
      event.key === 'Escape' &&
      this.opened &&
      this.mode === 'overlay' &&
      this.closeOnEsc
    )
      this.requestClose('keyboard');
  };
  private onMove = (): void => {
    const host = getTourHost(this);
    if (this.opened && !host.paused) this.position();
  };
}
