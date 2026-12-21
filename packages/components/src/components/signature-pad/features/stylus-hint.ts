/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-argument */
import { html, nothing } from 'lit';
import { defaultStylusButtons } from '../signature-extras.js';
import { getActionKey } from '../signature-pad-values.js';

type Host = Record<string, any>;

/** Renders the stylus hint, or the note that stylus buttons are off. */
export function render(host: Host) {
  if (host.readonly) return nothing;
  if (host.noStylusButtons)
    return html`<p part="stylus-hint" role="note">
      ${host.text('signatureStylusOff')}
    </p>`;
  const map = { ...defaultStylusButtons, ...host.stylusButtons };
  const name = (action: string) => host.text(getActionKey(action as never));
  return html`<p part="stylus-hint" role="note">
    ${host.text('signatureStylusHint', {
      barrel: name(map.barrel),
      eraser: name(map.eraser),
      double: name(map.double),
    })}
  </p>`;
}
