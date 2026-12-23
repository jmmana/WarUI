import { html, nothing, svg, type PropertyValues } from 'lit';
import { defineWarElement } from '../../base/registration.js';
import { WarKitElement } from '../../base/war-kit-element.js';

import { tourStyles } from './tour-styles.js';
import { en as tourMessages } from '@warlockcode/warui-core/i18n/messages/tour';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import './tour-types.js';
import { WarTourBaseRenderCard } from './tour-base-render-card.js';
import { getTourHost } from './tour-host.js';

registerMessages('tour', 'en', tourMessages);

/**
 * @tag war-tour
 *
 * Guided tours, checklists and onboarding prompts.
 *
 * @fires {CustomEvent<{open: boolean}>} war-open-change - The tour opened or closed.
 * @fires war-before-start - Cancelable.
 * @fires war-tour-start - A tour began.
 * @fires war-before-step - Cancelable; `detail.wait(promise)` delays the step.
 * @fires war-step-change - Another step is showing.
 * @fires war-tour-end - Finished, skipped or closed.
 * @fires war-action - A custom button was chosen.
 * @fires war-navigate - The next step is on another route.
 * @fires war-missing-target - A target could not be found.
 * @fires war-answer - A step form was completed.
 * @fires war-feedback - The closing question was answered.
 * @fires war-checklist-change - A task was completed.
 * @fires war-sandbox - Practice data should be loaded or reset.
 * @fires war-interaction - Local usage hook; nothing is sent anywhere.
 * @fires war-announce - A screen reader message was queued.
 * @fires war-error - Something failed.
 * @csspart base
 * @csspart overlay
 * @csspart spotlight
 * @csspart popover
 * @csspart content
 * @csspart controls
 * @slot body - Extra content of the current step when it sets `slot`.
 * @slot header - Extra header content.
 * @slot footer - Extra footer content.
 * @slot empty - Content of the empty state.
 * @slot tooltip - Extra help next to the controls.
 */
export class WarTour extends WarTourBaseRenderCard {
  static readonly suffix = 'tour';

  /** Loaded when a panel is configured; `tour/full` loads it up front. */
  static override features = defineFeatures({
    panels: {
      props: {
        launcher: false,
        checklist: null,
        celebrate: false,
        announcements: null,
        discovery: null,
        remind: false,
        paths: null,
        feedback: '',
      },
      load: () => import('./features/panels.js'),
    },
    card: {
      props: { opened: false },
      load: () => import('./features/card.js'),
    },
  });
  static override styles = [WarKitElement.styles as never, tourStyles];

  constructor() {
    super();
  }

  /** Restores the saved signature when the element connects. */
  override connectedCallback(): void {
    const host = getTourHost(this);
    super.connectedCallback();
    const doc = this.ownerDocument;
    const view = doc.defaultView;
    doc.addEventListener('keydown', host.onDocumentKey);
    view?.addEventListener('resize', host.onMove);
    doc.addEventListener('scroll', host.onMove, true);
    this.disposables.add(() => {
      doc.removeEventListener('keydown', host.onDocumentKey);
      view?.removeEventListener('resize', host.onMove);
      doc.removeEventListener('scroll', host.onMove, true);
      host.run++;
      host.clearStep();
    });
    // After the properties set by the page are in place.
    queueMicrotask(() => {
      if (!this.isConnected) return;
      if (this.autoStart) this.later('auto', () => this.checkAutoStart(), 100);
      if (this.remind) this.checkReminder();
      host.armDiscovery();
    });
  }

  /** Local facts for debugging; nothing is sent anywhere. */
  diagnostics(): {
    step: number;
    steps: number;
    renderMs: number;
    warnings: string[];
  } {
    return {
      step: this.getState().index,
      steps: this.steps.length,
      renderMs: Math.round(this.getDiagnostics().lastRenderMs * 10) / 10,
      warnings: this.validate(),
    };
  }

  /** Positions the surface and syncs focus after an update. */
  protected override updated(changed: PropertyValues): void {
    const host = getTourHost(this);
    super.updated(changed);
    // Set through the CSSOM, which a strict content policy allows.
    const surface = this.renderRoot.querySelector<HTMLElement>('.layer');
    surface?.style.setProperty('--_ms', `${this.duration}ms`);
    surface?.style.setProperty('--_ease', this.easing);
    const timer = this.renderRoot.querySelector<HTMLElement>('.timer');
    timer?.style.setProperty('--_timer', `${timer.dataset['ms']}ms`);
    if (changed.has('persistKey')) host.memory = null;
    if (changed.has('discovery') && this.isConnected) host.armDiscovery();
    // `open` set from markup or a binding starts the tour, and ends it.
    if (changed.has('opened')) {
      if (this.opened && !host.active) this.start(this.tour);
      else if (!this.opened && host.active) {
        this.opened = true;
        this.stop('closed');
      }
      if (this.opened !== host.reportedOpen) {
        host.reportedOpen = this.opened;
        this.send('open-change', { open: this.opened });
      }
    }
    const layer = this.renderRoot.querySelector<HTMLElement>('.layer');
    if (layer && !layer.matches(':popover-open')) {
      try {
        layer.showPopover?.();
      } catch {
        // Without a top layer the z-index still applies.
      }
    }
    if (layer) this.position();
  }

  private hold(value: boolean): void {
    const host = getTourHost(this);
    if (!this.autoAdvance || host.held === value) return;
    host.held = value;
    this.requestUpdate();
  }

  /** Renders the open tour: a status view or the current step. */
  private renderTour(): unknown {
    const host = getTourHost(this);
    if (!this.opened) return nothing;
    const step = this.current;
    const status = this.renderStatus(!step || !this.visibleSteps.length);
    if (status) return html`<div class="card">${status}</div>`;
    if (host.paused)
      return html`<button
        type="button"
        class="panel"
        @click=${() => this.resume()}
      >
        <span
          >${this.text('tourResume')}
          <span class="badge">${host.counter}</span></span
        >
      </button>`;
    if (this.mode === 'inline') return host.renderCard(step!);
    const count = 1 + (step!.targets?.length ?? 0);
    return html`<div
      class="layer ${this.animation && !host.reduced ? 'animate' : ''}"
      popover="manual"
    >
      <svg part="overlay" aria-hidden="true">
        ${
          this.overlay
            ? svg`<path class="dim" fill-rule="evenodd" @click=${host.onOverlay}></path>`
            : nothing
        }
        ${svg`<path part="spotlight" class="ring ${step!.pulse || this.pulse ? 'pulse' : ''}"></path>`}
        ${
          this.arrow === 'line' ? svg`<line class="connector"></line>` : nothing
        }
      </svg>
      ${
        step!.interactive
          ? nothing
          : Array.from(
              { length: count },
              () => html`<div class="blocker" @click=${host.onOverlay}></div>`,
            )
      }
      ${host.renderCard(step!)}
      ${
        this.arrow === 'arrow'
          ? html`<div class="arrow" part="arrow" hidden></div>`
          : nothing
      }
    </div>`;
  }

  private renderPanels(): unknown {
    return this.renderFeature('panels');
  }

  /** Renders the labelled group with the state of the tour. */
  protected override render() {
    const host = getTourHost(this);
    return this.kit(
      html`<div
        data-state=${host.paused ? 'paused' : this.opened ? 'open' : 'closed'}
        role="group"
        aria-label=${this.label || this.text('tourLabel')}
      >
        ${this.renderPanels()} ${this.renderTour()} ${this.renderExtras()}
      </div>`,
    );
  }
}

defineWarElement('tour', WarTour);

declare global {
  interface HTMLElementTagNameMap {
    'war-tour': WarTour;
  }
}

export { type WarTourCause, type WarTourState, type WarTourTask, type WarTourAnnouncement, type WarTourDiscovery, type WarTourPath, type WarTourTrigger, type WarTourTemplate } from './tour-types.js';
