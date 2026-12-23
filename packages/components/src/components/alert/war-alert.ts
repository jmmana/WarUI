import { AlertContentPropertiesBase } from './alert-base-content-properties.js';
import { AlertActionPropertiesBase } from './alert-base-action-properties.js';
import { AlertPlacementPropertiesBase } from './alert-base-placement-properties.js';
import { AlertRuntimePropertiesBase } from './alert-base-runtime-properties.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { alertFeatureStyles, alertStyles } from './alert-styles.js';
import { defineSeverity, knownSeverities, type WarAlertSeverity } from './severity.js';
import { en as alertEnglish } from '@warlockcode/warui-core/i18n/messages/alert';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures, loadFeature } from '../../base/features.js';

export type { WarAlertDensity, WarAlertAccentPosition, WarAlertSurface, WarAlertEventMap } from './alert-types.js';

registerMessages('alert', 'en', alertEnglish);
import './alert-shared-state.js';

export type { WarAlertAction, WarAlertFormControl } from './actions.js';

export type { WarAlertPluralForms } from './format.js';

export type { WarAlertSelection, WarAlertStore } from './rules.js';

export type {
  WarAlertBuiltinSeverity,
  WarAlertPoliteness,
  WarAlertSeverity,
} from './severity.js';

/**
 * Shows a severity-colored message with an icon and an accessible announcement.
 * @tag war-alert
 * @attr {string} severity - Built-in or registered severity. An unknown name resolves to `info`.
 * @attr {boolean} inherit-severity - Without a local severity, use the nearest `alert-severity` ancestor attribute.
 * @attr {string} appearance - Surface treatment: `filled | outlined | soft`. Defaults to `soft`.
 * @attr {string} variant - Alias of `appearance`; an explicit valid `appearance` takes precedence.
 * @attr {string} icon - Named icon (`info | check | warning | error | neutral`) or a text glyph.
 * @attr {string} icon-label - Accessible name for an informative icon. Omit for a decorative icon.
 * @attr {boolean} show-icon - Displays the icon. Set `show-icon="false"` to hide it and preserve alignment.
 * @attr {string} density - `compact | comfortable | spacious`.
 * @attr {boolean} accent - Show a severity-matched accent on the selected edge.
 * @attr {string} accent-position - `start | end | top | bottom`.
 * @attr {number} elevation - Preset shadow level, from 0 (flat) through 2.
 * @attr {boolean} shadow - Set `shadow="false"` to suppress the shadow regardless of elevation.
 * @attr {boolean} monochrome - Desaturates the severity treatment, including custom icons.
 * @attr {boolean} inverse - Swaps the foreground and background.
 * @attr {string} politeness - `polite | assertive | off` overrides the severity default.
 * @attr {string} surface - `flat | gradient` controls the background finish.
 * @attr {boolean} gradient - Enables the severity-tinted gradient when `surface` is unset.
 * @attr {boolean} status-indicator - Shows a dot for the alert's current severity.
 * @attr {string} indicator-target - Optional selector for a target in the current root or document. The property also accepts an element.
 * @attr {string} indicator-label - Gives the status dot an accessible name. Omit for a decorative dot.
 * @attr {boolean} collapsed - Hides the message while keeping the status indicator visible.
 * @attr {boolean} dismissible - Shows the Close button.
 * @attr {boolean} open - Set `open="false"` to hide the alert and remove its status indicator.
 * @slot - Alert message.
 * @slot icon - Replaces the decorative severity icon. Use `icon-label` to name an informative icon.
 * @slot actions - Actions displayed next to the alert content.
 * @csspart base - Alert surface.
 * @csspart message - Icon and live message.
 * @csspart content - Default content slot wrapper.
 * @csspart icon - Reserved icon space.
 * @csspart accent - Decorative edge indicator.
 * @csspart close - Dismiss button.
 * @csspart actions - Action slot wrapper.
 * @csspart indicator - Local status dot.
 * @cssprop --war-alert-accent-width - Width of the decorative accent.
 * @cssprop --war-alert-shadow - Overrides the elevation shadow.
 * @fires war-dismiss - Cancelable event before the alert is dismissed.
 * @fires war-action - Cancelable. An action ran; detail has `actionId`.
 * @fires war-undo - The undo action ran.
 * @fires war-form-submit - The embedded form was submitted; detail has `values`.
 * @fires war-open-change - `open` changed, controlled or not.
 * @fires war-escalate - The severity escalated.
 * @fires war-replace - Content was replaced in place.
 * @fires war-resize - The observed size changed.
 * @fires war-content-error - Slotted content failed.
 */
export class WarAlert extends AlertRuntimePropertiesBase {
  static override properties = {
    ...AlertContentPropertiesBase.properties,
    ...AlertActionPropertiesBase.properties,
    ...AlertPlacementPropertiesBase.properties,
    ...AlertRuntimePropertiesBase.properties,
  };

  static override styles = [WarElement.styles, alertStyles, alertFeatureStyles];

  /** Loaded when one of their properties is set; `alert/full` loads all. */
  /**
   * Holds the update while an open alert needs timing (queue, cap or progress bar) and it has not loaded.
   * @exception Core exception: without the hold, queued or capped alerts would all show at once and a progress bar would start before the timer is armed.
   */
  protected override scheduleUpdate(): void | Promise<unknown> {
    const needsTiming =
      this.open && (this.queue || this.maxConcurrentOpen > 0 || (this.autoClose && this.showProgress));
    if (!needsTiming || this.feature('timing')) return super.scheduleUpdate();
    return loadFeature(this, 'timing').then(() => super.scheduleUpdate());
  }

  static override features = defineFeatures({
    actions: {
      props: {
        primaryAction: undefined,
        secondaryActions: undefined,
        undoAction: undefined,
        formControls: undefined,
        actionLoading: undefined,
        actionDisabled: undefined,
        confirmDestructive: false,
        maxVisibleActions: 0,
        actionsDisabled: false,
        updateOnAction: false,
        actionCallback: undefined,
        undoCallback: undefined,
      },
      load: () => import('./features/actions.js'),
    },
    monitoring: {
      props: { observeSize: false, validationFor: '', onMetrics: undefined, fallback: '' },
      load: () => import('./features/monitoring.js'),
    },
    display: {
      props: {
        statusIndicator: false,
        indicatorTarget: undefined,
        indicatorLabel: undefined,
        virtualizeMessages: false,
      },
      load: () => import('./features/display.js'),
    },
    timing: {
      props: {
        autoClose: false,
        showProgress: false,
        pauseOnHover: true,
        pauseOnFocus: true,
        queue: '',
        queuePriority: 0,
        maxConcurrentOpen: 0,
      },
      load: () => import('./features/timing.js'),
    },
    rules: {
      props: {
        when: undefined,
        visible: undefined,
        suppressible: false,
        suppressionKey: '',
        visibleFrom: '',
        visibleUntil: '',
        now: undefined,
        maxShows: 0,
        frequency: 0,
        escalateAfter: 0,
        escalatedSeverity: '',
        store: undefined,
        select: undefined,
        group: '',
        groupPolicy: 'all',
        deferUntil: 'none',
        deferCondition: undefined,
        syncAcrossTabs: false,
        broadcastKey: '',
        featureFlag: '',
        experimentVariant: '',
        flagProvider: undefined,
        flagFallback: false,
      },
      load: () => import('./features/rules.js'),
    },
    placement: {
      props: {
        placement: 'inline',
        placementBreakpoints: undefined,
        position: 'top-end',
        bannerTarget: undefined,
        sticky: false,
        fixed: false,
        offset: 0,
        stack: '',
        stackGap: 8,
        stackOffset: 56,
        avoidCollisions: '',
        collisionPadding: 8,
        portal: false,
        portalHost: undefined,
        maxWidth: '',
        measure: 0,
        align: 'start',
        safeArea: false,
        safeAreaPadding: 0,
        anchor: undefined,
        side: 'bottom',
      },
      load: () => import('./features/placement.js'),
    },
  });

  /** Snapshot of the registered severity definitions, including the built-in levels. */
  static get severityMap(): ReadonlyMap<string, Readonly<WarAlertSeverity>> {
    return knownSeverities();
  }

  /** Registers a new severity. Invalid and duplicate registrations return false. */
  static registerSeverity(name: string, definition: WarAlertSeverity): boolean {
    return defineSeverity(name, definition);
  }

}

defineWarElement('alert', WarAlert);

declare global {
  interface HTMLElementTagNameMap {
    'war-alert': WarAlert;
  }
}
