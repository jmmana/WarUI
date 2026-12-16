/* eslint-disable @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access */
import { html, nothing } from 'lit';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export function render(host: Host) {
  const forms = host.remainingMessages;
  if (!forms) return nothing;
  const count = host.segments().filter((s: Row) => s.state !== 'filled').length;
  const rule = new Intl.PluralRules(host.i18n.locale).select(count);
  const text = forms[rule] ?? forms.other ?? '';
  return html`<div class="extra" part="remaining">
    ${host.pseudo(text.replace('{count}', String(count)))}
  </div>`;
}
