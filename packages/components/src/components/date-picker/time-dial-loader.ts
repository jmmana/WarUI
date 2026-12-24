import type { TemplateResult } from 'lit';
import type { TimeFieldController } from './time-field-controller.js';

/** Brings the clock face the first time it is drawn. */
export class TimeDialLoader {
  private draw: (() => TemplateResult) | undefined;

  constructor(time: TimeFieldController) {
    void import('./time-dial.js').then(({ createDial }) => {
      this.draw = createDial(time);
      time.host.requestUpdate();
    });
  }

  render(): TemplateResult | undefined {
    return this.draw?.();
  }
}
