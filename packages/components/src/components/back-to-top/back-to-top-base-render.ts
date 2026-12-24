import type { WarBackToTopHealth } from './back-to-top-reliability.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { getBackToTopHost } from './back-to-top-host.js';
import { BackToTopBaseActions } from './back-to-top-base-actions.js';

/** Values the back-to-top markup is drawn from. */
interface BackToTopView {
  name: string;
  badgeDisplay: string;
  labelledBy: string | undefined;
  describedBy: string;
  sectionCount: number;
  sectionPosition: number | undefined;
  description: string;
  text: boolean;
  percent: number;
  iconless: boolean;
  arrow: string;
  heavyReady: boolean;
  health: WarBackToTopHealth;
  stateMessage: string;
}
/** Badge target, tooltip handling and rendering of the back-to-top button. */
export abstract class BackToTopBaseRender extends BackToTopBaseActions {
  private applyBadgeScroll(): boolean {
    const host = getBackToTopHost(this);
    try {
      const target = host.resolveElement(host.badgeTarget);
      if (!target) return false;
      (target as HTMLElement).scrollIntoView?.({
        behavior: host.reducedMotion ? 'auto' : host.scrollBehavior,
        block: 'start',
      });
      host.emit('badge-activate', { count: host.badge, target });
      return true;
    } catch {
      return false;
    }
  }
  private openTooltip = (): void => {
    const host = getBackToTopHost(this);
    if ((!host.tooltip?.trim() && !this.hasSlottedTooltip()) || host.disabled || host.loading) return;
    if (host.tooltipTimer !== undefined) host.activeClock.clearTimeout(host.tooltipTimer);
    host.tooltipTimer = host.activeClock.setTimeout(() => {
      host.tooltipTimer = undefined;
      host.isTooltipOpen = true;
    }, host.tooltipDelayMs);
  };
  private hasSlottedTooltip(): boolean {
    const slot = this.renderRoot.querySelector<HTMLSlotElement>('slot[name="tooltip"]');
    return slot ? slot.assignedNodes().length > 0 : false;
  }
  private closeTooltip = (): void => {
    const host = getBackToTopHost(this);
    if (host.tooltipTimer !== undefined) host.activeClock.clearTimeout(host.tooltipTimer);
    host.tooltipTimer = undefined;
    host.isTooltipOpen = false;
  };
  private readonly handleFocus = (): void => {
    const host = getBackToTopHost(this);
    if (host.showOnFocus) this.openTooltip();
  };
  private readonly handleTooltipKeepOpen = (): void => {
    const host = getBackToTopHost(this);
    if (host.tooltipTimer !== undefined) host.activeClock.clearTimeout(host.tooltipTimer);
    host.tooltipTimer = undefined;
    host.isTooltipOpen = true;
  };
  private readonly handleEscape = (event: KeyboardEvent): void => {
    const host = getBackToTopHost(this);
    if (event.key !== 'Escape') return;
    if (host.isConfirming) {
      event.preventDefault();
      this.handleCancel();
      return;
    }
    if (host.isTooltipOpen || host.tooltipTimer !== undefined) {
      event.preventDefault();
      this.closeTooltip();
    }
  };
  private readonly handleConfirm = (): void => {
    const host = getBackToTopHost(this);
    if (host.disabled || host.loading) return;
    host.isConfirming = false;
    host.emitInteraction('scroll', 'click', host.scrollDirection);
    void host.applyScroll('user', host.scrollDirection);
  };
  private readonly handleCancel = (): void => {
    const host = getBackToTopHost(this);
    host.isConfirming = false;
  };
  /** Computes the accessible name of the button and the text of its badge. */
  private computeNameParts(): { name: string; badgeDisplay: string } {
    const host = getBackToTopHost(this);
    const slottedLabel = Array.from(
      this.renderRoot?.querySelector<HTMLSlotElement>('slot[name="label"]')?.assignedNodes() ?? [],
    ).map((node) => node.textContent ?? '').join(' ').trim();
    const baseName =
      host.label.trim() ||
      this.getAttribute('aria-label')?.trim() ||
      this.getAttribute('title')?.trim() ||
      slottedLabel ||
      this.formatMessage(
        host.scrollDirection === 'down' ? 'backToBottom' : 'backToTop',
      );
    const badgeSummary = host.badge > 0 ? this.badgeSummary : undefined;
    const badgeDisplay =
      host.badge > 0
        ? badgeSummary?.summarised
          ? badgeSummary.text
          : host.badge > 99
            ? `${this.formatNumber(99)}+`
            : this.formatNumber(host.badge)
        : '';
    const badgeDescription =
      host.badge > 0
        ? badgeSummary?.summarised
          ? `${this.formatMessage('backToTopNewItems', { count: badgeSummary.text })} ${this.formatMessage('backToTopSummarised', { count: badgeSummary.hidden })}`
          : this.formatMessage('backToTopNewItems', {
              count: this.formatNumber(host.badge),
            })
        : '';
    const name = badgeDescription ? `${baseName}, ${badgeDescription}` : baseName;
    return { name, badgeDisplay };
  }

  /** Computes every value the markup is drawn from. */
  private computeView(): BackToTopView {
    const host = getBackToTopHost(this);
    const { name, badgeDisplay } = this.computeNameParts();
    const labelledBy = this.getAttribute('aria-labelledby')?.trim();
    const describedBy = [
      this.getAttribute('aria-describedby')?.trim(),
      host.tooltip?.trim() ? host.instanceTooltipId : undefined,
      `${host.instanceTooltipId}-description`,
    ].filter(Boolean).join(' ');
    const sectionCount = host.sections ? host.getAllMatches(host.sections).length : 0;
    const sectionPosition = host.sectionIndex >= 0 ? host.sectionIndex + 1 : undefined;
    const description = host.textAlternative?.trim() || this.describe();
    const text = (host.showLabel || host.expandOnHover) && !host.compact;
    const percent = Math.round(host.ratio * 100);
    const iconless = host.icon === 'none' && host.showLabel && !host.compact;
    const arrow =
      host.icon === 'chevron' ? 'M6 15l6-6 6 6' : 'M12 19V5M5 12l7-7 7 7';
    const heavyReady = !host.lazyParts || host.partsReady;
    const health = this.health;
    const stateMessage =
      health === 'error'
        ? this.formatMessage('backToTopError', { message: host.errorInfo?.message ?? this.formatMessage('backToTopUnexpected') })
        : health === 'invalid'
          ? host.invalidMessage.trim() || this.formatMessage('backToTopInvalid')
          : health === 'partial'
            ? this.formatMessage('backToTopPartial')
            : health === 'empty' && host.emptyMessage.trim()
              ? host.emptyMessage.trim()
              : '';
    return {
      name, badgeDisplay, labelledBy, describedBy, sectionCount, sectionPosition, description,
      text, percent, iconless, arrow, heavyReady, health, stateMessage,
    };
  }

  /** Renders the icon, percent and label parts inside the button. */
  private renderButtonParts(view: BackToTopView) {
    const host = getBackToTopHost(this);
    const { name, heavyReady, percent, iconless, arrow, text, badgeDisplay } = view;
    return html`
        <span part="content" data-testid=${ifDefined(host.getTestId('content'))}><slot name="content"></slot></span>
        ${host.loading ? html`<span part="spinner" data-testid=${ifDefined(host.getTestId('spinner'))} aria-hidden="true"></span>` : nothing}
        ${
          host.progress && heavyReady
            ? html`<svg part="ring" data-testid=${ifDefined(host.getTestId('ring'))} viewBox="0 0 36 36" aria-hidden="true">
                <circle class="track" cx="18" cy="18" r="17" />
                <circle
                  class="bar"
                  cx="18"
                  cy="18"
                  r="17"
                  pathLength="100"
                  stroke-dashoffset=${100 - host.ratio * 100}
                />
              </svg>`
            : nothing
        }
        ${
          host.showPercent
            ? html`<span part="percent" data-testid=${ifDefined(host.getTestId('percent'))} aria-hidden="true">${percent}%</span>`
            : iconless
              ? nothing
              : html`<span part="icon" data-testid=${ifDefined(host.getTestId('icon'))} aria-hidden="true"
                  ><slot
                    ><svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d=${arrow} /></svg></slot
                ></span>`
        }
        ${
          text
            ? html`<span part="label" data-testid=${ifDefined(host.getTestId('label'))} aria-hidden="true" dir=${host.bidi === 'auto' ? 'auto' : this.direction}><slot name="label" @slotchange=${() => this.requestUpdate()}>${this.formatLabel(name)}</slot></span>`
            : nothing
        }
        ${host.badge > 0
          ? html`<span part="badge" data-testid=${ifDefined(host.getTestId('badge'))} aria-hidden="true" dir="ltr">${badgeDisplay}</span>`
          : nothing}
    `;
  }

  /** Renders the tooltip, description, confirmation, section controls, feature placeholder and status. */
  private renderPanels(view: BackToTopView) {
    const host = getBackToTopHost(this);
    const { heavyReady, description, health, stateMessage, sectionCount, sectionPosition } = view;
    return html`
      ${host.tooltip && heavyReady ? html`<span
        part="tooltip"
        data-testid=${ifDefined(host.getTestId('tooltip'))}
        id=${host.instanceTooltipId}
        role="tooltip"
        @pointerenter=${this.handleTooltipKeepOpen}
        @pointerleave=${this.closeTooltip}
        ?hidden=${!host.isTooltipOpen}
      ><slot name="tooltip">${host.tooltip}</slot></span>` : nothing}
      <span part="description" id="${host.instanceTooltipId}-description" class="sr">${description}</span>
      ${host.isConfirming
        ? html`<div part="confirmation" data-testid=${ifDefined(host.getTestId('confirmation'))} role="alertdialog" aria-modal="false" aria-labelledby="${host.instanceTooltipId}-confirm">
            <p id="${host.instanceTooltipId}-confirm">${host.confirmMessage || this.formatMessage('backToTopConfirm')}</p>
            <div>
              <button part="confirm" data-testid=${ifDefined(host.getTestId('confirm'))} type="button" @click=${this.handleConfirm}>${this.formatMessage('backToTopContinue')}</button>
              <button part="cancel" data-testid=${ifDefined(host.getTestId('cancel'))} type="button" @click=${this.handleCancel}>${this.formatMessage('backToTopCancel')}</button>
            </div>
          </div>`
        : nothing}
      ${host.sections && heavyReady
        ? html`<div part="section-controls" data-testid=${ifDefined(host.getTestId('sectionControls'))} role="group" aria-label=${this.formatMessage('backToTopSectionNavigation')} ?hidden=${!this.shown}>
            <button part="previous-section" data-testid=${ifDefined(host.getTestId('previousSection'))} type="button" aria-posinset=${ifDefined(sectionPosition)} aria-setsize=${ifDefined(sectionCount || undefined)} @click=${() => this.previousSection()}>${this.formatMessage('backToTopPreviousSection')}</button>
            <button part="next-section" data-testid=${ifDefined(host.getTestId('nextSection'))} type="button" aria-posinset=${ifDefined(sectionPosition)} aria-setsize=${ifDefined(sectionCount || undefined)} @click=${() => this.nextSection()}>${this.formatMessage('backToTopNextSection')}</button>
          </div>`
        : nothing}
      ${host.hasLoadingFeature
        ? html`<span part="feature-placeholder" data-testid=${ifDefined(host.getTestId('featurePlaceholder'))} role="status" aria-live="polite">${this.formatMessage('backToTopLoadingFeature')}</span>`
        : nothing}
      ${stateMessage
        ? html`<span part="state-message" data-testid=${ifDefined(host.getTestId('stateMessage'))} role=${health === 'error' ? 'alert' : 'status'}>${stateMessage}</span>`
        : nothing}
      ${health === 'error'
        ? html`<button part="retry" data-testid=${ifDefined(host.getTestId('retry'))} type="button" @click=${() => this.retry()}>${this.formatMessage('backToTopRetry')}</button>`
        : nothing}
      <span part="empty" data-testid=${ifDefined(host.getTestId('empty'))}><slot name="empty">${host.emptyMessage || nothing}</slot></span>
      <span part="status" data-testid=${ifDefined(host.getTestId('status'))} class="sr" role="status" aria-live=${host.announceLevel}
        >${host.loading
          ? this.formatMessage('backToTopLoading')
          : stateMessage || host.announcement || (host.showPercent && !host.announceMilestones ? '' : host.changeSummary)}</span
      >
    `;
  }

  override render() {
    const host = getBackToTopHost(this);
    const view = this.computeView();
    const { name, labelledBy, describedBy } = view;
    return html`<button
        part="base"
        data-testid=${ifDefined(host.getTestId('base'))}
        type="button"
        dir=${this.direction}
        aria-label=${ifDefined(labelledBy ? undefined : name)}
        aria-labelledby=${ifDefined(labelledBy)}
        aria-describedby=${describedBy}
        aria-invalid=${host.invalid || host.invalidValue ? 'true' : nothing}
        aria-busy=${host.loading ? 'true' : 'false'}
        aria-controls=${ifDefined(host.tooltip?.trim() ? host.instanceTooltipId : undefined)}
        aria-expanded=${host.tooltip?.trim() ? String(host.isTooltipOpen) : nothing}
        ?disabled=${host.disabled || host.loading}
        @pointerenter=${host.handlePointerEnter}
        @pointerleave=${host.handlePointerLeave}
        @focus=${host.handleVisualFocus}
        @blur=${host.handleVisualBlur}
        @click=${host.handleClick}
        @keydown=${this.handleEscape}
      >
        ${this.renderButtonParts(view)}
      </button>
      ${this.renderPanels(view)}`;
  }
}
