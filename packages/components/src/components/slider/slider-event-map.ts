import type { WarSliderEventDetail, WarSliderHoldDetail, WarSliderClampDetail, WarSliderSyncErrorDetail, WarSliderZoneChangeDetail, WarSliderRetryDetail, WarSliderPopoverDetail, WarSliderFocusDetail, WarSliderInvalidDetail, WarSliderPresetDetail, WarSliderWarningConfirmDetail, WarSliderLinkUpdateDetail, WarSliderSubmitDetail, WarSliderRestoreDetail, WarSliderInteractionDetail, WarSliderMuteDetail, WarSliderSeekDetail, WarSliderZoomDetail } from './slider-event-types.js';
import type { WarSliderStreamDetail, WarSliderDeviceConfirmDetail, WarSliderDeviceErrorDetail, WarSliderScheduleDetail, WarSliderSpeedDetail, WarSliderHydrateDetail, WarSliderAnnounceDetail, WarSliderChangeSummaryDetail, WarSliderKeymapActionDetail, WarSliderLocaleChangeDetail, WarSliderErrorDetail, WarSliderFeatureDetail, WarSliderPauseDetail } from './slider-feature-event-types.js';

export interface WarSliderEventMap {
  'war-slider-input-start': CustomEvent<WarSliderEventDetail>;
  'war-slider-input': CustomEvent<WarSliderEventDetail>;
  'war-slider-input-end': CustomEvent<WarSliderEventDetail>;
  'war-slider-change': CustomEvent<WarSliderEventDetail>;
  'war-slider-clamp': CustomEvent<WarSliderClampDetail>;
  'war-slider-sync-error': CustomEvent<WarSliderSyncErrorDetail>;
  'war-slider-hold-complete': CustomEvent<WarSliderHoldDetail>;
  'war-slider-hold-cancel': CustomEvent<WarSliderHoldDetail>;
  'war-slider-zone-change': CustomEvent<WarSliderZoneChangeDetail>;
  'war-slider-retry': CustomEvent<WarSliderRetryDetail>;
  'war-slider-popover-open': CustomEvent<WarSliderPopoverDetail>;
  'war-slider-popover-close': CustomEvent<WarSliderPopoverDetail>;
  'war-slider-popover-apply': CustomEvent<WarSliderPopoverDetail>;
  'war-slider-focus': CustomEvent<WarSliderFocusDetail>;
  'war-slider-blur': CustomEvent<WarSliderFocusDetail>;
  'war-slider-invalid': CustomEvent<WarSliderInvalidDetail>;
  'war-slider-preset-select': CustomEvent<WarSliderPresetDetail>;
  'war-slider-warning-confirm': CustomEvent<WarSliderWarningConfirmDetail>;
  'war-slider-link-update': CustomEvent<WarSliderLinkUpdateDetail>;
  'war-slider-submit': CustomEvent<WarSliderSubmitDetail>;
  'war-slider-submit-success': CustomEvent<WarSliderSubmitDetail>;
  'war-slider-submit-error': CustomEvent<WarSliderSubmitDetail>;
  'war-slider-submit-cancel': CustomEvent<WarSliderSubmitDetail>;
  'war-slider-restore': CustomEvent<WarSliderRestoreDetail>;
  'war-slider-interaction': CustomEvent<WarSliderInteractionDetail>;
  'war-slider-mute-change': CustomEvent<WarSliderMuteDetail>;
  'war-slider-seek': CustomEvent<WarSliderSeekDetail>;
  'war-slider-zoom-fit': CustomEvent<WarSliderZoomDetail>;
  'war-slider-zoom-reset': CustomEvent<WarSliderZoomDetail>;
  'war-slider-stream-update': CustomEvent<WarSliderStreamDetail>;
  'war-slider-device-confirm': CustomEvent<WarSliderDeviceConfirmDetail>;
  'war-slider-device-error': CustomEvent<WarSliderDeviceErrorDetail>;
  'war-slider-schedule-start': CustomEvent<WarSliderScheduleDetail>;
  'war-slider-schedule-end': CustomEvent<WarSliderScheduleDetail>;
  'war-slider-schedule-cancel': CustomEvent<WarSliderScheduleDetail>;
  'war-slider-speed-change': CustomEvent<WarSliderSpeedDetail>;
  'war-slider-hydrate': CustomEvent<WarSliderHydrateDetail>;
  'war-slider-announce': CustomEvent<WarSliderAnnounceDetail>;
  'war-slider-change-summary': CustomEvent<WarSliderChangeSummaryDetail>;
  'war-slider-keymap-action': CustomEvent<WarSliderKeymapActionDetail>;
  'war-slider-locale-change': CustomEvent<WarSliderLocaleChangeDetail>;
  'war-slider-error': CustomEvent<WarSliderErrorDetail>;
  'war-slider-feature-load': CustomEvent<WarSliderFeatureDetail>;
  'war-slider-feature-error': CustomEvent<WarSliderFeatureDetail>;
  'war-slider-pause-change': CustomEvent<WarSliderPauseDetail>;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface HTMLElementEventMap extends WarSliderEventMap {}
}

/** Scoped registry of linked slider groups per root node (prevents cross-shadow/test leaks). */
