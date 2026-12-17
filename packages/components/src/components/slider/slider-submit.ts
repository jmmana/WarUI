import type { WarSliderSubmitDetail } from './slider-event-types.js';
import type { WarSliderErrorDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { updateInteractionStats } from './slider-persistence.js';

/** Executes submit for the slider. */
export async function handleSubmit(host: SliderHost): Promise<boolean> {
  if (host.isSubmitting || host.busy || host.disabled) return false;

  const { token, valid } = await handleSubmitPart3(host);
  if (token !== host.submitToken) return false;
  if (!valid) {
    host.isSubmitting = false;
    host.submitStatus = 'idle';
    host.syncHostAttrs();
    host.requestUpdate();
    return false;
  }

  const { allowed, value, rawValue } = handleSubmitPart2(host);
  if (!allowed) {
    host.isSubmitting = false;
    host.submitStatus = 'idle';
    host.syncHostAttrs();
    host.requestUpdate();
    return false;
  }

  handleSubmitPart4(host);

  try {
    if (typeof host.onSubmit === 'function') {
      await host.onSubmit(value, rawValue, host);
    }
    if (token !== host.submitToken) return false;
    handleSubmitPart5(host, value, rawValue);
    return true;
  } catch (err) {
    if (token !== host.submitToken) return false;
    const errMsg = handleSubmitPart1(err, host, value, rawValue);
    if (host.isConnected) {
      host.handleAnnouncementEnqueue('error', errMsg);
    }
    return false;
  }
}

/** Runs part 5 of handleSubmit, split out to keep each function short. */
function handleSubmitPart5(
  host: SliderHost,
  value: string | number | Date,
  rawValue: number,
) {
  host.isSubmitting = false;
  host.submitStatus = 'success';
  host.submitMessage = host.getMessage('sliderSubmitSuccess');
  updateInteractionStats(host, 'submit', value, rawValue, value, 0);
  host.syncHostAttrs();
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
    host.handleAnnouncementEnqueue('status', host.submitMessage);
  }
}

/** Runs part 4 of handleSubmit, split out to keep each function short. */
function handleSubmitPart4(host: SliderHost) {
  if (host.isConnected) {
    host.handleAnnouncementEnqueue(
      'status',
      host.loadingLabel || host.getMessage('sliderLoading'),
    );
  }
}

/** Runs part 3 of handleSubmit, split out to keep each function short. */
async function handleSubmitPart3(host: SliderHost) {
  const token = ++host.submitToken;
  host.isSubmitting = true;
  host.submitStatus = 'pending';
  host.submitMessage = '';
  host.syncHostAttrs();
  host.requestUpdate();

  const valid = await host.validate({ show: true });
  return { token, valid };
}

/** Runs part 2 of handleSubmit, split out to keep each function short. */
function handleSubmitPart2(host: SliderHost) {
  const value = host.getValue();
  const rawValue = host.internalRaw;

  const allowed = host.dispatchEvent(
    new CustomEvent<WarSliderSubmitDetail>('war-slider-submit', {
      detail: { value, rawValue, status: 'pending' },
      bubbles: true,
      composed: true,
      cancelable: true,
    }),
  );
  return { allowed, value, rawValue };
}

/** Runs part 1 of handleSubmit, split out to keep each function short. */
function handleSubmitPart1(
  err: unknown,
  host: SliderHost,
  value: string | number | Date,
  rawValue: number,
) {
  const errMsg =
    err instanceof Error && err.message
      ? err.message
      : host.getMessage('sliderSubmitError');
  host.isSubmitting = false;
  host.submitStatus = 'error';
  host.submitMessage = errMsg;
  host.lastFailedSource = 'handler';
  host.syncHostAttrs();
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
  return errMsg;
}

/** Executes cancelSubmit for the slider. */
export function handleCancelSubmit(host: SliderHost): void {
  if (!host.isSubmitting) return;
  host.submitToken += 1;
  host.isSubmitting = false;
  host.submitStatus = 'idle';
  host.submitMessage = '';
  host.syncHostAttrs();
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
