import { renderChipControl } from './chip-render-control.js';
import { renderChipActions, renderChipPopups } from './chip-render-actions.js';
import { renderChipPending } from './chip-render-leading.js';
import { renderChipContents } from './chip-render-contents.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';

import { getChipOwnLocale, getChipDirection } from './chip-locale.js';
import { getChipTestId } from './chip-runtime.js';

import { isChipDisabled } from './chip-state.js';
import {
  getChipAccessibleDescription,
  formatChipDescription,
  getChipIdsText,
} from './chip-a11y.js';
import { hasChipTooltip } from './chip-tooltip.js';

import type { WarChipHost } from './chip-host.js';

/** Render the description and the text alternative read by assistive technology. */
function renderChipTexts(
  host: WarChipHost,
  description: string,
  descId: string,
  altId: string,
) {
  const showText = host.textAlternative !== 'hidden';
  return html`
    ${
      description
        ? html`<span class="sr-only" id=${descId}>${description}</span>`
        : nothing
    }
    ${
      showText
        ? html`<span
            part="text-alternative"
            id=${altId}
            class=${host.textAlternative === 'assistive' ? 'sr-only' : ''}
            >${formatChipDescription(host)}</span
          >`
        : nothing
    }
  `;
}

/** Get the explicit accessible name from aria-labelledby ids or aria-label. */
function getChipExplicitName(host: WarChipHost): string | undefined {
  return (
    getChipIdsText(host, host.ariaLabelledbyIds) ||
    host.ariaLabelText?.trim() ||
    undefined
  );
}

/** Render chip. */
export function renderChip(host: WarChipHost) {
  if (host.pendingRemoval) return renderChipPending(host);
  const contents = renderChipContents(host);
  const explicitName = getChipExplicitName(host);
  const descId = `war-chip-${host.uid}-description`;
  const tipId = `war-chip-${host.uid}-tooltip`;
  const altId = `war-chip-${host.uid}-text`;
  const description = getChipAccessibleDescription(host);
  const showText = host.textAlternative !== 'hidden';
  const hasTip = hasChipTooltip(host);
  const describedBy =
    [showText ? altId : '', description ? descId : '', hasTip ? tipId : '']
      .filter(Boolean)
      .join(' ') || undefined;
  const control = renderChipControl(host, contents, explicitName, describedBy);
  const colorInfo = host.resolvedColor;
  const customColorStyle = colorInfo
    ? `--war-chip-custom-fill: ${colorInfo.value}`
    : undefined;
  return html`<span
      part="base"
      data-testid=${ifDefined(getChipTestId(host, 'base'))}
      style=${ifDefined(customColorStyle)}
      ?data-custom-color=${Boolean(colorInfo)}
      data-custom-tone=${ifDefined(colorInfo?.foregroundTone)}
      ?data-low-contrast=${Boolean(colorInfo?.lowContrast)}
      @mouseenter=${host.handlePointerEnter}
      @mouseleave=${host.handlePointerLeave}
      @pointerdown=${host.handlePointerDown}
      @focusin=${host.handleFocusIn}
      @focusout=${host.handleFocusOut}
      dir=${getChipDirection(host)}
      lang=${ifDefined(getChipOwnLocale(host))}
      title=${ifDefined(
        host.reason && (isChipDisabled(host) || host.isReadonly)
          ? host.reason
          : host.error || undefined,
      )}
      ?data-disabled=${isChipDisabled(host)}
      ?data-readonly=${host.isReadonly}
      @click=${host.handleClick}
      @keydown=${host.handleKeydown}
    >
      ${control} ${renderChipActions(host)} ${renderChipPopups(host, tipId)}
    </span>
    ${renderChipTexts(host, description, descId, altId)}`;
}
