import { handleEnqueueAnnouncement } from './slider-announce.js';
import { resolveDefaultRaw } from './slider-value.js';
import { syncValidity } from './slider-validation.js';
import { syncHostAttrs } from './slider-theming.js';
import { syncFormValue } from './slider-form-state.js';
import { getNormalizedStops, getBounds } from './slider-option-getters.js';
import { getEffectiveSizeTier, isInteractionLockedState } from './slider-validation-getters.js';
import { getActiveZone } from './slider-scale-getters.js';
import type { PropertyValues } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { validateSliderMessage } from './slider-i18n.js';
import { SLIDER_DENSITIES, SLIDER_THEMES } from './slider-theme.js';
import type { SliderHost } from './slider-host.js';
import { closePortal } from './slider-portal.js';
import { applyModelWithAdapter } from './slider-ssr.js';
import { syncReducedMotionPreference, getEffectiveReducedMotion } from './slider-modes.js';
import { handleAutoStartSchedule } from './slider-schedule.js';
import { syncAttachMediaElement, syncMutedToMedia } from './slider-media.js';
import { syncBindPopoverOutside, closePopoverOutside } from './slider-popover.js';
import { handleCancelAllInteractions } from './slider-hold.js';
import { syncAttachLinkedElement, syncToLinked } from './slider-feedback.js';
import { syncRegisterLinkGroup } from './slider-links.js';
import { syncReconcileModel, syncReconcileFromRaw } from './slider-change.js';
import { createResizeObserver, createIntersectionObserver, getShadowActiveElement } from './slider-observers.js';
import { syncCatalog } from './slider-messages.js';
import { updateDiagnosticWarning } from './slider-reliability-ops.js';
import { syncPreviewEffectTarget } from './slider-media-controls.js';
import { handleClearJumpAnimation } from './slider-pointer.js';
import { formatRawValue } from './slider-format.js';
import { getCurrentTime } from './slider-clock.js';

/** Executes willUpdate for the slider. */
export function handleWillUpdate(host: SliderHost, changed: PropertyValues): void {
  host.renderMeasureStartMs = getCurrentTime(host);
  handleWillUpdateTheme(host, changed);
  handleWillUpdateObservers(host, changed);
  handleWillUpdateLazyFeatures(host, changed);
  handleWillUpdateHydration(host, changed);
  handleWillUpdateInteraction(host, changed);
  handleWillUpdatePopover(host, changed);

  if ((changed.has('adapter') || changed.has('model')) && host.adapter && host.model !== undefined) {
    applyModelWithAdapter(host, host.model, false);
  }

  handleWillUpdateValue(host, changed);

  handleWillUpdateModel(host, changed);

  handleWillUpdateLinks(host, changed);

  handleWillUpdateText(host, changed);

  syncCatalog(host);
  syncFormValue(host);
  syncHostAttrs(host);
  syncToLinked(host);
}

/** Resets an invalid theme or density to its default. */
function handleWillUpdateTheme(host: SliderHost, changed: PropertyValues) {
  if (changed.has('theme') && host.theme != null) {
    const valid = SLIDER_THEMES.includes(host.theme);
    if (!valid) host.theme = 'auto';
  }
  if (changed.has('density') && host.density != null) {
    const valid = SLIDER_DENSITIES.includes(host.density);
    if (!valid) host.density = 'default';
  }
}

/** Recreates observers and the size tier when their inputs change. */
function handleWillUpdateObservers(host: SliderHost, changed: PropertyValues) {
  if (changed.has('sharedObservers') || changed.has('lazyParts')) {
    createIntersectionObserver(host);
    if (host.hasUpdated) {
      createResizeObserver(host);
    }
  }
  if (
    changed.has('resizeMode') ||
    changed.has('minSize') ||
    changed.has('responsive') ||
    changed.has('compactBreakpoint')
  ) {
    host.sizeTier = getEffectiveSizeTier(host);
  }
}

/** Loads the zoom and diagnostics features when their properties are enabled. */
function handleWillUpdateLazyFeatures(host: SliderHost, changed: PropertyValues) {
  if (host.lazy && changed.has('zoom') && host.zoom) {
    void host.loadFeature('zoom');
  }
  if (host.lazy && changed.has('diagnosticsPanel') && host.diagnosticsPanel) {
    void host.loadFeature('diagnostics');
  }
}

/** Records shadow focus, hydrates from SSR and stops jump animations for reduced motion. */
function handleWillUpdateHydration(host: SliderHost, changed: PropertyValues) {
  host.hasShadowFocusBeforeUpdate = host.hasUpdated
    ? Boolean(getShadowActiveElement(host))
    : false;
  if (
    (host.ssr || host.hasAttribute('data-ssr-value')) &&
    !host.isHydrated
  ) {
    host.hydrateFromSsr(false);
  }
  if (changed.has('motion') && getEffectiveReducedMotion(host)) {
    handleClearJumpAnimation(host);
  }
}

/** Cancels interactions and announces loading when the interaction state changes. */
function handleWillUpdateInteraction(host: SliderHost, changed: PropertyValues) {
  if (
    changed.has('disabled') ||
    changed.has('readOnly') ||
    changed.has('loading') ||
    changed.has('busy') ||
    changed.has('print')
  ) {
    if (isInteractionLockedState(host)) {
      handleCancelAllInteractions(host);
      if (host.disabled) host.cancelDebounce();
    }
    if (
      ((changed.has('loading') && host.loading) ||
        (changed.has('busy') && host.busy)) &&
      host.isConnected
    ) {
      handleEnqueueAnnouncement(host, 
        'status',
        host.loadingLabel || host.getMessage('sliderLoading'),
      );
    }
  }
}

/** Binds or closes the popover outside-click handling when the popover state changes. */
function handleWillUpdatePopover(host: SliderHost, changed: PropertyValues) {
  if (
    changed.has('popoverOpen') ||
    changed.has('floating') ||
    changed.has('container')
  ) {
    if (host.popoverOpen && host.floating) {
      syncBindPopoverOutside(host);
    } else {
      closePopoverOutside(host);
      closePortal(host);
    }
  }
}

/** Parses a changed value property into the raw value or an invalid-data hint. */
function handleWillUpdateValue(host: SliderHost, changed: PropertyValues) {
  if (changed.has('value')) {
    if (host.lockWhileDragging && (host.isDragging || host.isHolding) && !host.controlled) {
      const parsedPending = host.parseExternalInput(host.value);
      if (parsedPending !== null) {
        host.pendingStreamRaw = parsedPending.raw;
        host.streamDroppedWhileDragging += 1;
      }
    } else {
      const parsed = host.parseExternalInput(host.value);
      if (parsed !== null) {
        host.invalidDataHint = '';
        host.hasExplicitValue = true;
        host.valueKind = parsed.kind;
        if (parsed.raw !== host.internalRaw) {
          syncReconcileFromRaw(host, parsed.raw, true);
        }
        host.lastGoodRawValue = host.internalRaw;
        host.lastGoodExternalValue = host.getValue();
      } else if (
        host.value === null ||
        host.value === undefined ||
        host.value === ''
      ) {
        host.invalidDataHint = '';
        host.hasExplicitValue = false;
        host.internalRaw = resolveDefaultRaw(host);
      } else {
        const { min, max } = getBounds(host);
        host.invalidDataHint = host.getMessage('sliderInvalidRangeHint', {
          min: formatRawValue(host, min, false),
          max: formatRawValue(host, max, false),
        });
        updateDiagnosticWarning(host, `Invalid value ignored: ${String(host.value)}`);
      }
    }
  }
}

/** Reconciles the model and syncs media, mute, schedule and speed after property changes. */
function handleWillUpdateModel(host: SliderHost, changed: PropertyValues) {
  if (
    changed.has('min') ||
    changed.has('max') ||
    changed.has('step') ||
    changed.has('precision') ||
    changed.has('type') ||
    changed.has('axis') ||
    changed.has('stops') ||
    changed.has('defaultValue') ||
    changed.has('zoom') ||
    changed.has('rating') ||
    changed.has('neutralStart') ||
    changed.has('speed')
  ) {
    syncReconcileModel(host, false);
  }

  if (changed.has('media') || changed.has('volumeCurve') || changed.has('seek')) {
    syncAttachMediaElement(host);
  }

  if (changed.has('muted')) {
    syncMutedToMedia(host);
  }

  if (changed.has('schedule')) {
    host.isScheduleAutoStarted = false;
    handleAutoStartSchedule(host);
  }

  if (changed.has('speed')) {
    syncReducedMotionPreference(host);
  }
}

/** Syncs preview, zones, linked elements, persistence and validity after property changes. */
function handleWillUpdateLinks(host: SliderHost, changed: PropertyValues) {
  if (changed.has('preview') || changed.has('value')) {
    syncPreviewEffectTarget(host);
  }

  if (changed.has('zones')) {
    host.lastActiveZone = getActiveZone(host);
  }

  if (changed.has('syncWith')) {
    syncAttachLinkedElement(host);
  }

  if (changed.has('link') || changed.has('tagPrefix')) {
    syncRegisterLinkGroup(host);
  }

  if (
    (changed.has('persistKey') || changed.has('persistStorage')) &&
    host.isConnected &&
    host.persistKey.trim() !== host.restoredPersistKey
  ) {
    host.restorePersistedValue();
  }

  if (
    changed.has('required') ||
    changed.has('invalid') ||
    changed.has('error') ||
    changed.has('validators') ||
    changed.has('value')
  ) {
    syncValidity(host);
  }
}

/** Validates the message format and re-parses the value when the collator changes. */
function handleWillUpdateText(host: SliderHost, changed: PropertyValues) {
  if (changed.has('messageFormat') && host.messageFormat) {
    const issues = validateSliderMessage(host.messageFormat);
    if (issues.length > 0) {
      devWarn(
        'war-slider',
        `Invalid messageFormat template: ${issues.join('; ')}`,
        isDevMode() || (host.constructor as unknown as { development: boolean }).development,
      );
    }
  }

  if (changed.has('collator') && getNormalizedStops(host).length > 0 && host.hasExplicitValue) {
    const currentVal = host.value;
    const reParsed = host.parseExternalInput(currentVal);
    if (reParsed !== null) {
      host.internalRaw = reParsed.raw;
    }
  }
}
