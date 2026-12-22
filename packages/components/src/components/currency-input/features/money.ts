/** The money bar of the currency input and the typing gestures, loaded when one of their properties is set. */
import { css, html, nothing, type TemplateResult } from 'lit';
import { codes } from '../currency-input-codes.js';
import type { CurrencyInputHost } from '../currency-input-host.js';

export { createController } from '../currency-input-gestures.js';

type MoneyHost = CurrencyInputHost & { renderFeature: (name: string) => unknown };

export const styles = css`
  .money {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-block-start: 4px;
  }
  .money button,
  .money select {
    font: inherit;
    min-height: 2em;
  }
`;

/** Currency selector, when `currency-selector` is set. */
function renderCurrencySelect(host: MoneyHost): TemplateResult | typeof nothing {
  if (!host.currencySelector) return nothing;
  return html`<select
part="currency"
aria-label=${`${host.label || 'Amount'}: currency`}
?disabled=${host.disabled || host.readonly}
@change=${(event: Event) => {
      const select = event.target as HTMLSelectElement;
      host.changeCurrency(select.value);
      select.value = host.currency;
    }}
>
${host.currencies.map(
      (code) =>
        html`<option value=${code} ?selected=${code === host.currency}>
${code} ${host.rules?.[code]?.symbol ?? ''}
</option>`,
    )}
</select>`;
}

/** Sign toggle button, when `sign-toggle` is set. */
function renderSignToggle(host: MoneyHost): TemplateResult | typeof nothing {
  if (!host.signToggle) return nothing;
  return html`<button
type="button"
part="sign"
aria-label="Change sign"
?disabled=${host.disabled || host.readonly || !host.allowNegative}
@click=${() => host.toggleSign()}
>
±
</button>`;
}

/** Quick amount buttons of `amount-presets`. */
function renderPresets(host: MoneyHost, presets: number[]): TemplateResult | typeof nothing {
  if (!presets.length) return nothing;
  const locked = host.disabled || host.readonly;
  return html`<span part="presets" role="group" aria-label="Quick amounts">
${presets.map(
    (amount) =>
      html`<button
type="button"
?disabled=${locked}
@click=${() =>
          host.presetMode === 'add' ? host.addAmount(amount) : host.setValue(amount)}
>
${host.presetMode === 'add' ? '+' : ''}${host.display(amount)}
</button>`,
  )}
</span>`;
}

/** The bar under the field; nothing while none of its parts is asked for. */
export function render(host: MoneyHost) {
  const presets = codes(host.amountPresets).map(Number);
  const isShown =
    host.currencySelector ||
    presets.length ||
    host.signToggle ||
    host.calculator ||
    host.asOf !== undefined;
  if (!isShown) return nothing;
  return html`<div class="money">
${renderCurrencySelect(host)}${renderSignToggle(host)}
${host.renderFeature('calculator')}
${host.asOf !== undefined ? html`<span part="as-of" id="as-of">${host.asOfText()}</span>` : nothing}
${renderPresets(host, presets)}
</div>`;
}
