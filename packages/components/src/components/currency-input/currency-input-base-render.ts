import { html } from 'lit';
import { CurrencyInputBaseDisplay } from './currency-input-base-display.js';

/** Template of the currency input: the numeric field plus the money bar. */
export abstract class CurrencyInputBaseRender extends CurrencyInputBaseDisplay {
  override render() {
    return html`${super.render()}${this.renderFeature('money')}`;
  }
}
