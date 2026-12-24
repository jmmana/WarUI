import { html, nothing } from 'lit';
import { getCheckboxHost } from './checkbox-host.js';
import { CheckboxBaseInteraction } from './checkbox-base-interaction.js';

/** Template of the checkbox. */
export abstract class CheckboxBaseRender extends CheckboxBaseInteraction {
  /** Renders the row with its pointer handlers, the control and the text content. @exception default-path */
  protected override render() {
    const host = getCheckboxHost(this);
    return html`<div
      part="row"
      @pointerdown=${(event: PointerEvent) => host.onPointerDown(event)}
      @pointermove=${(event: PointerEvent) => host.onPointerMove(event)}
      @contextmenu=${(event: MouseEvent) => host.onContextMenu(event)}
    >
      ${this.renderControl()}
      ${this.renderContent()}
    </div>`;
  }

  /** The checkbox button with its indicator. @exception default-path */
  private renderControl() {
    const host = getCheckboxHost(this);
    const state = host.indeterminate ? 'mixed' : String(host.checked);
    const errorText = host.displayedErrorMessage();
    const describedBy =
      [
        host.ariaDescribedBy,
        host.description ? host.descriptionId : '',
        host.helperText ? host.helperId : '',
        errorText ? host.errorId : '',
      ]
        .filter(Boolean)
        .join(' ') || undefined;
    const requestedTargetSize = Number(host.hitTarget);
    const targetSize = Number.isFinite(requestedTargetSize)
      ? Math.max(24, Math.min(128, requestedTargetSize))
      : 40;
    const indicatorContent = this.renderIndicator();
    return html`
      <button
        part="control"
        type="button"
        role="checkbox"
        style=${`--war-checkbox-motion: ${host.animated && !host.testMode ? Math.max(0, Math.min(2000, Number(host.animationDuration) || 0)) : 0}ms; --war-checkbox-hit-target: ${targetSize}px`}
        aria-checked=${state}
        aria-labelledby=${host.ariaLabel ? nothing : host.labelId}
        aria-label=${host.ariaLabel || nothing}
        aria-describedby=${describedBy ?? nothing}
        aria-required=${String(host.required)}
        aria-invalid=${String(host.invalid || Boolean(host.error || host.errorMessage || host.serverError))}
        aria-readonly=${String(host.readOnly)}
        aria-busy=${host.loading ? 'true' : nothing}
        aria-disabled=${String(host.isDisabled())}
        lang=${host.localize.locale}
        dir=${host.getEffectiveDirection()}
        data-war-checkbox-state=${state}
        data-war-checkbox-disabled=${String(host.isDisabled())}
        data-war-checkbox-invalid=${String(host.invalid || Boolean(host.error || host.errorMessage || host.serverError))}
        ?disabled=${host.isDisabled() || host.loading}
        @click=${(event: MouseEvent) => host.onControlClick(event)}
        @keydown=${(event: KeyboardEvent) => host.handleControlKeyDown(event)}
        @blur=${() => host.onBlur()}
      >
        <span part="indicator" aria-hidden="true">${indicatorContent}</span>
      </button>
    `;
  }

  /** Loading, indeterminate, checked or empty indicator content. @exception default-path */
  private renderIndicator() {
    const host = getCheckboxHost(this);
    const indicatorContent = host.loading
      ? html`<slot name="loading-icon"><span part="spinner"></span></slot>`
      : host.indeterminate
        ? html`<slot name="indeterminate-icon"
            >${host.indeterminateIcon || '−'}</slot
          >`
        : host.checked
          ? html`<slot name="checked-icon">${host.checkedIcon || '✓'}</slot>`
          : nothing;
    return indicatorContent;
  }

  /** Announcements, label, description, helper and error text. @exception default-path */
  private renderContent() {
    const host = getCheckboxHost(this);
    const errorText = host.displayedErrorMessage();
    return html`
      <div part="content">
        ${
          host.name
            ? html`<span
                part="group-announcement"
                class="visually-hidden"
                aria-live="polite"
                aria-atomic="true"
                >${host.groupAnnouncement}</span
              >`
            : nothing
        }
        ${
          host.announceChanges
            ? html`<span
                part="announcement"
                class="visually-hidden"
                aria-live="polite"
                aria-atomic="true"
                >${host.announcement}</span
              >`
            : nothing
        }
        <span
          id=${host.labelId}
          part="label"
          class=${host.hideLabel ? 'visually-hidden' : ''}
          @click=${(event: MouseEvent) => host.onLabelClick(event)}
        >
          <bdi part="label-text" dir="auto"
            ><slot name="label"
              >${host.label || host.localize.message('checkboxLabel')}</slot
            ></bdi
          >
          ${host.required ? html`<span part="required" aria-hidden="true">*</span>` : ''}
        </span>
        ${host.description ? html`<span id=${host.descriptionId} part="description">${host.description}</span>` : ''}
        ${host.helperText ? html`<span id=${host.helperId} part="helper">${host.helperText}</span>` : ''}
        ${errorText ? html`<span id=${host.errorId} part="error">${errorText}</span>` : ''}
        ${this.renderFeature('feedback')}
      </div>
    `;
  }
}
