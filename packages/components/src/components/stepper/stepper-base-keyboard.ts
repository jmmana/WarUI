import { STEPPER_FIELDS } from './stepper-shared.js';
import { getStepperHost } from './stepper-host.js';
import { WarStepperBaseReporting } from './stepper-base-reporting.js';

/** Keyboard and pointer handling of the stepper. */
export abstract class WarStepperBaseKeyboard extends WarStepperBaseReporting {
  protected override get defaultKeys(): Record<string, string> {
    return {
      ArrowRight: this.text('stepperKeyNext'),
      ArrowLeft: this.text('stepperKeyPrev'),
      Home: this.text('stepperKeyFirst'),
      End: this.text('stepperKeyLast'),
      Enter: this.text('stepperKeyOpen'),
    };
  }
  // ---------------------------------------------------------- handlers

  private onKey(event: KeyboardEvent): void {
    const host = getStepperHost(this);
    const headers = Array.from(
      this.renderRoot.querySelectorAll<HTMLElement>('[data-header]'),
    );
    const at = headers.indexOf(event.target as HTMLElement);
    if (at < 0) return;
    const vertical = host.shownOrientation === 'vertical';
    const rtl = !vertical && this.direction === 'rtl';
    const forward = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
    const backward = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
    let to: number;
    if (event.key === forward) to = (at + 1) % headers.length;
    else if (event.key === backward)
      to = (at - 1 + headers.length) % headers.length;
    else if (event.key === 'Home') to = 0;
    else if (event.key === 'End') to = headers.length - 1;
    else return;
    event.preventDefault();
    for (const header of headers) header.tabIndex = -1;
    headers[to]!.tabIndex = 0;
    headers[to]!.focus();
    if (this.activation === 'auto')
      void this.goTo(headers[to]!.dataset.header!, 'keyboard');
  }
  private onPointerDown(event: PointerEvent): void {
    const host = getStepperHost(this);
    if (!this.swipe) return;
    if ((event.target as Element).closest?.(`${STEPPER_FIELDS},button`)) return;
    host.swipeFrom = { x: event.clientX, id: event.pointerId };
  }
  private onPointerMove(event: PointerEvent): void {
    const host = getStepperHost(this);
    if (host.swipeFrom?.id !== event.pointerId) return;
    let dx = event.clientX - host.swipeFrom.x;
    const forward = this.direction === 'rtl' ? dx > 0 : dx < 0;
    const target = this.activeStep + (forward ? 1 : -1);
    // Resist where there is nowhere to go.
    if (!(forward ? host.items[target] : this.canGoTo(target))) dx *= 0.2;
    this.style.setProperty('--_over', `${dx}px`);
  }
  private onPointerUp(event: PointerEvent): void {
    const host = getStepperHost(this);
    const from = host.swipeFrom;
    host.swipeFrom = null;
    this.style.removeProperty('--_over');
    if (from?.id !== event.pointerId) return;
    const dx = event.clientX - from.x;
    if (Math.abs(dx) < 60) return;
    const forward = this.direction === 'rtl' ? dx > 0 : dx < 0;
    if (forward) void this.next('swipe');
    else void this.goTo(this.activeStep - 1, 'swipe');
  }
}
