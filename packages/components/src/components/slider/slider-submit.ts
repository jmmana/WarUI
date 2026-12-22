import { handleEnqueueAnnouncement } from './slider-announce.js';
import { syncHostAttrs } from './slider-theming.js';
import type { WarSliderSubmitDetail } from './slider-event-types.js';
import type { WarSliderErrorDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { updateInteractionStats } from './slider-persistence.js';

/** Executes submit for the slider. */
export async function handleSubmit(host: SliderHost): Promise<boolean> {
  if (host.isSubmitting || host.busy || host.disabled) return false;

  const token = ++host.submitToken;
  host.isSubmitting = true;
  host.submitStatus = 'pending';
  host.submitMessage = '';
  syncHostAttrs(host);
  host.requestUpdate();

  const valid = await host.validate({ show: true });
  if (token !== host.submitToken) return false;
  if (!valid) {
    host.isSubmitting = false;
    host.submitStatus = 'idle';
    syncHostAttrs(host);
    host.requestUpdate();
    return false;
  }

  const value = host.getValue();
  const rawValue = host.internalRaw;

  const allowed = emitSubmitEvent(host, value, rawValue);
  if (!allowed) {
    host.isSubmitting = false;
    host.submitStatus = 'idle';
    syncHostAttrs(host);
    host.requestUpdate();
    return false;
  }

  emitSubmitLoadingAnnouncement(host);

  try {
    if (typeof host.onSubmit === 'function') {
      await host.onSubmit(value, rawValue, host);
    }
    if (token !== host.submitToken) return false;
    handleSubmitSuccess(host, value, rawValue);
    return true;
  } catch (err) {
    if (token !== host.submitToken) return false;
    handleSubmitFailure(host, err, value, rawValue);
    return false;
  }
}

/** Announces the loading state of a submit to assistive technology. */
function emitSubmitLoadingAnnouncement(host: SliderHost) {
  if (host.isConnected) {
    handleEnqueueAnnouncement(host, 
      'status',
      host.loadingLabel || host.getMessage('sliderLoading'),
    );
  }
}

/** Emits the cancelable submit event; false when a listener canceled it. */
function emitSubmitEvent(host: SliderHost, value: string | number | Date, rawValue: number) {
  return host.dispatchEvent(
    new CustomEvent<WarSliderSubmitDetail>('war-slider-submit', {
      detail: { value, rawValue, status: 'pending' },
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
}

/** Records a successful submit and emits the success event and announcement. */
function handleSubmitSuccess(host: SliderHost, value: string | number | Date, rawValue: number) {
  host.isSubmitting = false;
    host.submitStatus = 'success';
    host.submitMessage = host.getMessage('sliderSubmitSuccess');
    updateInteractionStats(host, 'submit', value, rawValue, value, 0);
    syncHostAttrs(host);
    host.requestUpdate();
    host.dispatchEvent(
      new CustomEvent<WarSliderSubmitDetail>('war-slider-submit-success', {
        detail: {
          value,
          rawValue,
          status: 'success',
          message: host.submitMessage,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (host.isConnected) {
      handleEnqueueAnnouncement(host, 'status', host.submitMessage);
    }
}

/** Records a failed submit and emits the error events and announcement. */
function handleSubmitFailure(host: SliderHost, err: unknown, value: string | number | Date, rawValue: number) {
  const errMsg =
      err instanceof Error && err.message
        ? err.message
        : host.getMessage('sliderSubmitError');
    host.isSubmitting = false;
    host.submitStatus = 'error';
    host.submitMessage = errMsg;
    host.lastFailedSource = 'handler';
    syncHostAttrs(host);
    host.requestUpdate();
    host.dispatchEvent(
      new CustomEvent<WarSliderSubmitDetail>('war-slider-submit-error', {
        detail: {
          value,
          rawValue,
          status: 'error',
          message: errMsg,
          error: err,
        },
        bubbles: true,
        composed: true,
      }),
    );
    host.dispatchEvent(
      new CustomEvent<WarSliderErrorDetail>('war-slider-error', {
        detail: {
          source: 'handler',
          message: errMsg,
          error: err,
          value,
          rawValue,
          attempts: 1,
          recoverable: true,
        },
        bubbles: true,
        composed: true,
      }),
    );
    if (host.isConnected) {
      handleEnqueueAnnouncement(host, 'error', errMsg);
    }
}

/** Executes cancelSubmit for the slider. */
export function handleCancelSubmit(host: SliderHost): void {
  if (!host.isSubmitting) return;
  host.submitToken += 1;
  host.isSubmitting = false;
  host.submitStatus = 'idle';
  host.submitMessage = '';
  syncHostAttrs(host);
  host.requestUpdate();
  host.dispatchEvent(
    new CustomEvent<WarSliderSubmitDetail>('war-slider-submit-cancel', {
      detail: {
        value: host.getValue(),
        rawValue: host.internalRaw,
        status: 'canceled',
      },
      bubbles: true,
      composed: true,
    }),
  );
}
