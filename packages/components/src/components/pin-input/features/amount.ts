/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access */
import { html, nothing } from 'lit';
import { formatPinInputNumber } from '../pin-input-i18n.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;

export function render(host: Host) {
  if (host.amount === undefined || !Number.isFinite(host.amount))
    return nothing;
  const options: Intl.NumberFormatOptions = host.currency
    ? { style: 'currency', currency: host.currency }
    : host.unit
      ? { style: 'unit', unit: host.unit }
      : {};
  return html`<bdi part="amount"
    >${formatPinInputNumber(host.amount, host.localize.locale, options)}</bdi
  >`;
}
