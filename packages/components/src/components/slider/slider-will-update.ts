import type { PropertyValues } from 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { validateSliderMessage } from './slider-i18n.js';
import { SLIDER_DENSITIES, SLIDER_THEMES } from './slider-theme.js';
import type { SliderHost } from './slider-host.js';

/** Executes willUpdate for the slider. */
export function handleWillUpdate(host: SliderHost, changed: PropertyValues): void {
  host.renderMeasureStartMs = host.now();
  if (changed.has('theme') && host.theme != null) {
    const valid = SLIDER_THEMES.includes(host.theme);
    if (!valid) host.theme = 'auto';
  }
  if (changed.has('density') && host.density != null) {
    const valid = SLIDER_DENSITIES.includes(host.density);
    if (!valid) host.density = 'default';
  }
  if (changed.has('sharedObservers') || changed.has('lazyParts')) {
    host.setupIntersectionObserver();
    if (host.hasUpdated) {
      host.setupResizeObserver();
    }
  }
  if (
    changed.has('resizeMode') ||
    changed.has('minSize') ||
    changed.has('responsive') ||
    changed.has('compactBreakpoint')
  ) {
    host.sizeTier = host.effectiveSizeTier;
  }
  if (host.lazy && changed.has('zoom') && host.zoom) {
    void host.loadFeature('zoom');
  }
  if (host.lazy && changed.has('diagnosticsPanel') && host.diagnosticsPanel) {
    void host.loadFeature('diagnostics');
  }
  host.hadShadowFocusBeforeUpdate = host.hasUpdated
    ? Boolean(host.getShadowActiveElement())
    : false;
  if (
    (host.ssr || host.hasAttribute('data-ssr-value')) &&
    !host.hydrated
  ) {
    host.hydrateFromSsr(false);
  }
  if (changed.has('motion') && host.effectiveReducedMotion) {
    host.clearJumpAnimation();
  }
  if (
    changed.has('disabled') ||
    changed.has('readOnly') ||
    changed.has('loading') ||
    changed.has('busy') ||
    changed.has('print')
  ) {
    if (host.isInteractionLocked) {
      host.cancelAllInteractions();
      if (host.disabled) host.cancelDebounce();
    }
    if (
      ((changed.has('loading') && host.loading) ||
        (changed.has('busy') && host.busy)) &&
      host.isConnected
    ) {
      host.enqueueAnnouncement(
        'status',
        host.loadingLabel || host.message('sliderLoading'),
      );
    }
  }
  if (
    changed.has('popoverOpen') ||
    changed.has('floating') ||
    changed.has('container')
  ) {
    if (host.popoverOpen && host.floating) {
      host.bindPopoverOutside();
    } else {
      host.unbindPopoverOutside();
      host.cleanupPortal();
    }
  }

  if ((changed.has('adapter') || changed.has('model')) && host.adapter && host.model !== undefined) {
    host.applyModelWithAdapter(host.model, false);
  }

  if (changed.has('value')) {
    if (host.lockWhileDragging && (host.dragging || host.holding) && !host.controlled) {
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
          host.reconcileFromRaw(parsed.raw, true);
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
        host.internalRaw = host.resolveDefaultRaw();
      } else {
        const { min, max } = host.bounds;
        host.invalidDataHint = host.message('sliderInvalidRangeHint', {
          min: host.formatRawValue(min, false),
          max: host.formatRawValue(max, false),
        });
        host.recordDiagnosticWarning(`Invalid value ignored: ${String(host.value)}`);
      }
    }
  }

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
    host.reconcileModel(false);
  }

  if (changed.has('media') || changed.has('volumeCurve') || changed.has('seek')) {
    host.attachMediaElement();
  }

  if (changed.has('muted')) {
    host.syncMutedToMedia();
  }

  if (changed.has('schedule')) {
    host.scheduleAutoStarted = false;
    host.maybeAutoStartSchedule();
  }

  if (changed.has('speed')) {
    host.syncReducedMotionPreference();
  }

  if (changed.has('preview') || changed.has('value')) {
    host.syncPreviewEffectTarget();
  }

  if (changed.has('zones')) {
    host.lastActiveZone = host.activeZone;
  }

  if (changed.has('syncWith')) {
    host.attachLinkedElement();
  }

  if (changed.has('link') || changed.has('tagPrefix')) {
    host.registerLinkGroup();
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
    host.syncValidity();
  }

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

  if (changed.has('collator') && host.normalizedStops.length > 0 && host.hasExplicitValue) {
    const currentVal = host.value;
    const reParsed = host.parseExternalInput(currentVal);
    if (reParsed !== null) {
      host.internalRaw = reParsed.raw;
    }
  }

  host.syncCatalog();
  host.syncFormValue();
  host.syncHostAttrs();
  host.syncToLinked();
}
