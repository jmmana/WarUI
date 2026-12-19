import { html, nothing, type TemplateResult } from 'lit';
import { codes } from './currency-input-codes.js';
import { getCurrencyInputHost } from './currency-input-host.js';
import { CurrencyInputBaseDisplay } from './currency-input-base-display.js';

/** Template of the currency input: the numeric field plus the money bar. */
export abstract class CurrencyInputBaseRender extends CurrencyInputBaseDisplay {
  override render() {
    const host = getCurrencyInputHost(this);
    const presets = codes(host.amountPresets).map(Number);
    return html`${super.render()}${
      host.currencySelector ||
      presets.length ||
      host.signToggle ||
      host.calculator ||
      host.asOf !== undefined
        ? html`<div class="money">
            ${this.renderCurrencySelect()}${this.renderSignToggle()}
            ${this.renderFeature('calculator')}
            ${
              host.asOf !== undefined
                ? html`<span part="as-of" id="as-of">${this.asOfText()}</span>`
                : nothing
            }
            ${this.renderPresets(presets)}
          </div>`
        : nothing
    }`;
  }

  /** Currency selector, when `currency-selector` is set. */
  private renderCurrencySelect(): TemplateResult | typeof nothing {
    const host = getCurrencyInputHost(this);
    if (!host.currencySelector) return nothing;
    return html`<select
      part="currency"
      aria-label=${`${this.label || 'Amount'}: currency`}
      ?disabled=${this.disabled || this.readonly}
      @change=${(event: Event) => {
        const select = event.target as HTMLSelectElement;
        this.changeCurrency(select.value);
        select.value = this.currency;
      }}
    >
      ${this.currencies.map(
        (code) =>
          html`<option value=${code} ?selected=${code === this.currency}>
            ${code} ${host.rules?.[code]?.symbol ?? ''}
          </option>`,
      )}
    </select>`;
  }

  /** Sign toggle button, when `sign-toggle` is set. */
  private renderSignToggle(): TemplateResult | typeof nothing {
    const host = getCurrencyInputHost(this);
    if (!host.signToggle) return nothing;
    return html`<button
      type="button"
      part="sign"
      aria-label="Change sign"
      ?disabled=${this.disabled || this.readonly || !this.allowNegative}
      @click=${() => this.toggleSign()}
    >
      ±
    </button>`;
  }

  /** Quick amount buttons of `amount-presets`. */
  private renderPresets(presets: number[]): TemplateResult | typeof nothing {
    const host = getCurrencyInputHost(this);
    if (!presets.length) return nothing;
    const locked = this.disabled || this.readonly;
    return html`<span part="presets" role="group" aria-label="Quick amounts">
      ${presets.map(
        (amount) =>
          html`<button
            type="button"
            ?disabled=${locked}
            @click=${() =>
              host.presetMode === 'add'
                ? this.addAmount(amount)
                : this.setValue(amount)}
          >
            ${host.presetMode === 'add' ? '+' : ''}${this.display(amount)}
          </button>`,
      )}
    </span>`;
  }
}
