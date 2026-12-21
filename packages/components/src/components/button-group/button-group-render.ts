import { html, nothing, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { createGroupRenderScope } from './button-group-render-scope.js';
import { renderGroupStatus } from './button-group-render-status.js';
import { warButtonGroupTestHooks } from './button-group-reliability.js';
import type { ButtonGroupHost } from './button-group-host.js';
import { getAxis, isJoined } from './button-group-layout-state.js';
import { getTRaw } from './button-group-locale-formatting.js';
import { renderTrigger } from './button-group-slot-content.js';

/** Executes render for WarButtonGroup. */
export function render(host: ButtonGroupHost) {
  const scope = createGroupRenderScope(host);
  const { trailing, showOverflow, hasHeader, hasLabel, gap, externalName, displayLabel, direction, locale, groupRole, separateTrigger, place, selecting, describedby, groupStyle, isLoading } = scope;
  return html`<div
    class="wrap"
    dir=${direction}
    lang=${locale}
    data-writing-mode=${host.writingMode}
    data-testid=${ifDefined(warButtonGroupTestHooks.testId('base'))}
    @focusout=${host.onFocusOut}
  >
    <div part="header" ?hidden=${!hasLabel}>
      ${applyRenderForRender(hasLabel, host, hasHeader, displayLabel)}
    </div>
    <div
      part="group"
      role=${host.toolbar || host.isRoving ? 'toolbar' : groupRole}
      dir=${direction}
      data-testid=${ifDefined(warButtonGroupTestHooks.testId('group'))}
      aria-orientation=${ifDefined(
        host.toolbar || host.isRoving ? host.orientation : undefined,
      )}
      aria-labelledby=${ifDefined(hasLabel && !host.pseudoLocale ? 'label' : undefined)}
      aria-label=${ifDefined(externalName)}
      aria-describedby=${ifDefined(describedby || undefined)}
      aria-description=${ifDefined(host.describe() || undefined)}
      aria-disabled=${ifDefined(host.disabled ? 'true' : undefined)}
      aria-invalid=${ifDefined(host.rangeInvalid || host.invalid ? 'true' : undefined)}
      aria-busy=${ifDefined(isLoading ? 'true' : undefined)}
      data-readonly=${ifDefined(host.readOnly ? '' : undefined)}
      data-label-overflow=${host.labelOverflow}
      data-axis=${getAxis(host)}
      data-pattern=${ifDefined(host.pattern === 'none' ? undefined : host.pattern)}
      data-gap=${gap}
      data-select=${ifDefined(selecting ? host.mode : undefined)}
      data-indicator=${host.indicator}
      ?data-slider=${host.mode === 'single' && host.indicator === 'slider'}
      ?data-attached=${isJoined(host)}
      ?data-wrap=${host.wrapping}
      ?data-equal=${host.equalWidth}
      ?data-block=${host.block}
      ?data-truncate=${host.block || host.equalWidth || host.labelOverflow === 'ellipsis'}
      style=${groupStyle}
    >
      ${renderGroupSlotContent(host, { trailing, showOverflow, separateTrigger, place })}
    </div>
    ${renderGroupStatus(host, scope)}
  </div>`;
}

/** Applies render of render late for render. */
function applyRenderOfRenderLate(host: ButtonGroupHost, place: (kind: "overflow" | "menu" | "clear") => string, separateTrigger: boolean): TemplateResult | typeof nothing {
  return host.hasMenuTrigger
    ? renderTrigger(host, 
      'menu',
      place('menu'),
      separateTrigger,
      false
    )
    : nothing;
}

/** Applies render of render early for render. */
function applyRenderOfRenderEarly(host: ButtonGroupHost, showOverflow: boolean, place: (kind: "overflow" | "menu" | "clear") => string, separateTrigger: boolean): TemplateResult | typeof nothing {
  return host.overflow === 'menu'
    ? renderTrigger(host, 
      'overflow',
      showOverflow ? place('overflow') : 'last',
      separateTrigger && showOverflow,
      !showOverflow
    )
    : nothing;
}

/** Applies render for render for render. */
function applyRenderForRender(hasLabel: boolean, host: ButtonGroupHost, hasHeader: boolean, displayLabel: string): TemplateResult | typeof nothing {
  return hasLabel
    ? html`<span
            part="label"
            id="label"
            dir=${ifDefined(host.bidi === 'none' ? undefined : 'auto')}
            data-bidi=${host.bidi}
            data-testid=${ifDefined(warButtonGroupTestHooks.testId('label'))}
            aria-hidden=${ifDefined(host.pseudoLocale ? 'true' : undefined)}
            ?data-hidden=${host.hideLabel}
            >${hasHeader
        ? html`<slot name="header" @slotchange=${host.onContent}></slot>`
        : displayLabel}</span
          >`
    : html`<slot name="header" @slotchange=${host.onContent}></slot>`;
}

/** Applies render for render. */
function applyRender(trailing: ("clear" | "overflow" | "menu")[], place: (kind: "overflow" | "menu" | "clear") => string, separateTrigger: boolean, host: ButtonGroupHost): TemplateResult | typeof nothing {
  return trailing.includes('clear')
    ? html`<button
            class="trigger"
            part="trigger clear button"
            type="button"
            data-kind="clear"
            data-position=${place('clear')}
            data-testid=${ifDefined(warButtonGroupTestHooks.testId('clear'))}
            ?data-separator=${separateTrigger}
            aria-label=${getTRaw(host, 'clearSelection')}
            ?disabled=${host.disabled || host.readOnly}
            @click=${host.onClear}
          >
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M4 4l8 8M12 4l-8 8" stroke-linecap="round"></path>
            </svg>
          </button>`
    : nothing;
}

/** Renders the slider indicator, the slot, the separator and the overflow parts of the group. */
function renderGroupSlotContent(host: ButtonGroupHost, parts: { trailing: ('clear' | 'overflow' | 'menu')[]; showOverflow: boolean; separateTrigger: boolean; place: (kind: 'overflow' | 'menu' | 'clear') => string }) {
  const { trailing, showOverflow, separateTrigger, place } = parts;
  return html`
      ${host.partsReady && host.mode === 'single' && host.indicator === 'slider'
        ? html`<span part="indicator" aria-hidden="true" data-empty></span>`
        : nothing}
      <slot @slotchange=${host.onContent}></slot>
      ${separateTrigger && trailing.length > 0
        ? html`<span part="separator" aria-hidden="true"></span>`
        : nothing}
      ${applyRenderOfRenderEarly(host, showOverflow, place, separateTrigger)}
      ${applyRenderOfRenderLate(host, place, separateTrigger)}
      ${applyRender(trailing, place, separateTrigger, host)}
  `;
}
