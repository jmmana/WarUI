import { html, nothing } from 'lit';
import { clamp } from './gauge-core.js';
import { devWarn } from '../../base/dev-warn.js';
import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseValueLayer } from './gauge-base-value-layer.js';

/** Readout, badges, legend and table of the gauge. */
export abstract class GaugeBaseReadout extends GaugeBaseValueLayer {
  private readout() {
    const host = getGaugeHost(this);
    const t = host.text;
    const bidi = (value: string) =>
      host.isolateBidi ? html`<bdi>${value}</bdi>` : value;
    if (host.error)
      return html`<span part="value" role="alert">${host.error}</span>`;
    if (host.loading) return html`<span part="sublabel">${t.loading}</span>`;
    if (host.value === null)
      return html`<span part="sublabel"
        >${host.emptyText || t.emptyText}</span
      >`;
    if (!host.showValue) return nothing;
    const value = host.limit(host.value);
    const current = host.frame ? host.shown : host.clamp ? value : host.value;
    const text = host.valueText(current);
    const unit = host.unit
      ? html`<span part="unit">${bidi(host.unit)}</span>`
      : nothing;
    let custom: unknown;
    try {
      custom = host.valueTemplate?.(current, text);
    } catch (error) {
      devWarn('war-gauge', `valueTemplate threw: ${String(error)}`);
    }
    return html`<slot name="value"
      >${
        custom !== undefined
          ? html`<span part="value">${custom}</span>`
          : html`<span part="value"
                >${host.unitPosition === 'prefix' ? unit : nothing}
                ${bidi(text)}
                ${host.unitPosition === 'suffix' ? unit : nothing}</span
              >${host.unitPosition === 'below' ? unit : nothing}`
      }</slot
    >`;
  }


  private badges() {
    const host = getGaugeHost(this);
    const out = [];
    if (host.delta !== undefined) {
      const up = host.delta > 0;
      const good = host.deltaPolarity === 'positive-good' ? up : !up;
      const eastern = host.colorConvention === 'east-asian';
      const tone =
        host.delta === 0 || host.deltaPolarity === 'neutral'
          ? 'secondary'
          : (eastern ? !good : good)
            ? 'success'
            : 'danger';
      out.push(
        html`<span part="badge delta" data-tone=${tone}
          >${host.delta === 0 ? '' : up ? '▲' : '▼'}
          ${host.format(host.delta, {
            signDisplay: host.signDisplay,
            ...host.deltaFormat,
          })}</span
        >`,
      );
    }
    const range = host.value === null ? undefined : host.rangeOf(host.value);
    if (host.showRangeBadge && range?.label)
      out.push(html`<span part="badge range-badge">${range.label}</span>`);
    return out;
  }


  private legend() {
    const host = getGaugeHost(this);
    const items = host.rings ?? host.ranges ?? [];
    return html`<div part="legend">
      ${items.map(
        (item) =>
          html`<span
            ><span part="swatch" data-color=${item.color ?? ''}></span
            >${item.label}</span
          >`,
      )}
    </div>`;
  }


  private table() {
    const host = getGaugeHost(this);
    const t = host.text;
    return html`<table>
      <caption>
        ${this.getAccessibleSummary()}
      </caption>
      <tr>
        <th>${t.range}</th>
        <th>${t.from}</th>
        <th>${t.to}</th>
      </tr>
      ${(host.ranges ?? []).map(
        (r) =>
          html`<tr>
            <td>${r.label}</td>
            <td>${host.format(r.start)}</td>
            <td>${host.format(r.end)}</td>
          </tr>`,
      )}
    </table>`;
  }
}
