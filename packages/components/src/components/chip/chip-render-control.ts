import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { getChipMessage } from './chip-locale.js';
import { getChipTestId } from './chip-runtime.js';

import {
  isChipSelectable,
  isChipDisabled,
  isChipInvalid,
  getChipSafeHref,
  isChipExternal,
  isChipInteractive,
} from './chip-state.js';

import { hasChipTooltip } from './chip-tooltip.js';

import type { WarChipHost } from './chip-host.js';

/** Render the chip as a link when it has a safe href. */
function renderChipLink(
  host: WarChipHost,
  contents: unknown,
  explicitName: string | undefined,
  describedBy: string | undefined,
  href: string,
) {
  const external = isChipExternal(host);
  return html`<a
    part="control"
    data-testid=${ifDefined(getChipTestId(host, 'control'))}
    aria-label=${ifDefined(explicitName)}
    aria-describedby=${ifDefined(describedBy)}
    aria-busy=${ifDefined(host.loading ? 'true' : undefined)}
    href=${ifDefined(isChipDisabled(host) ? undefined : href)}
    target=${ifDefined(host.target)}
    rel=${ifDefined(
      host.rel ??
        (host.target === '_blank' ? 'noopener noreferrer' : undefined),
    )}
    role=${ifDefined(isChipDisabled(host) ? 'link' : undefined)}
    tabindex=${ifDefined(isChipDisabled(host) || !host.rovingTabStop ? -1 : undefined)}
    aria-disabled=${ifDefined(isChipDisabled(host) ? 'true' : undefined)}
    data-external=${ifDefined(external ? '' : undefined)}
    >${contents}${
      external
        ? html`<span class="sr-only">
            (${host.externalLabel ?? getChipMessage(host, 'externalLink')})</span
          >`
        : nothing
    }</a
  >`;
}

/** Render the chip as a button when it is interactive. */
function renderChipButton(
  host: WarChipHost,
  contents: unknown,
  explicitName: string | undefined,
  describedBy: string | undefined,
) {
  const invalid = isChipInvalid(host);
  const choice = host.variant === 'choice';
  return html`<button
    part="control"
    data-testid=${ifDefined(getChipTestId(host, 'control'))}
    type="button"
    role=${ifDefined(choice ? 'radio' : undefined)}
    aria-label=${ifDefined(explicitName)}
    aria-describedby=${ifDefined(describedBy)}
    aria-busy=${ifDefined(host.loading ? 'true' : undefined)}
    tabindex=${ifDefined(host.rovingTabStop ? undefined : -1)}
    ?disabled=${isChipDisabled(host)}
    aria-pressed=${ifDefined(isChipSelectable(host) && !choice ? String(host.selected) : undefined)}
    aria-checked=${ifDefined(choice ? String(host.selected) : undefined)}
    aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
  >
    ${contents}
  </button>`;
}

/** Render the chip as a plain span when it has no action. */
function renderChipPlain(
  host: WarChipHost,
  contents: unknown,
  explicitName: string | undefined,
  describedBy: string | undefined,
) {
  const invalid = isChipInvalid(host);
  const hasTip = hasChipTooltip(host);
  const labelled = Boolean(explicitName || describedBy);
  return html`<span
    part="control"
    data-testid=${ifDefined(getChipTestId(host, 'control'))}
    role=${ifDefined(labelled ? 'group' : undefined)}
    tabindex=${ifDefined(hasTip && !isChipDisabled(host) ? 0 : undefined)}
    aria-label=${ifDefined(explicitName)}
    aria-describedby=${ifDefined(describedBy)}
    aria-busy=${ifDefined(host.loading ? 'true' : undefined)}
    aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
    >${contents}</span
  >`;
}

/** Render the link, button or plain span that holds the chip contents. */
export function renderChipControl(
  host: WarChipHost,
  contents: unknown,
  explicitName: string | undefined,
  describedBy: string | undefined,
) {
  const href = getChipSafeHref(host);
  if (href !== undefined)
    return renderChipLink(host, contents, explicitName, describedBy, href);
  if (isChipInteractive(host))
    return renderChipButton(host, contents, explicitName, describedBy);
  return renderChipPlain(host, contents, explicitName, describedBy);
}
