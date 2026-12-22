import { handleEnqueueAnnouncement } from './slider-announce.js';
import { applyRawChange } from './slider-change.js';
import { formatRemainingDuration, type WarSliderScheduleRule, type WarSliderScheduleState } from './slider-model.js';
import type { WarSliderScheduleDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { handleClearScheduledInterval, getCurrentTime, handleClearScheduledTimeout, createScheduledTimeout, createScheduledInterval } from './slider-clock.js';

/** Executes resolveScheduleRule for the slider. */
export function resolveScheduleRule(host: SliderHost, ruleOrIndex?: WarSliderScheduleRule | number,): WarSliderScheduleRule | null {
  if (ruleOrIndex && typeof ruleOrIndex === 'object') {
    return ruleOrIndex;
  }
  if (Array.isArray(host.schedule)) {
    const idx = typeof ruleOrIndex === 'number' ? ruleOrIndex : 0;
    return (host.schedule[idx] as WarSliderScheduleRule | undefined) ?? null;
  }
  if (host.schedule && typeof host.schedule === 'object') {
    return host.schedule as WarSliderScheduleRule;
  }
  return null;
}

/** Executes maybeAutoStartSchedule for the slider. */
export function handleAutoStartSchedule(host: SliderHost): void {
  if (host.isScheduleAutoStarted || !host.schedule) return;
  if (
    !Array.isArray(host.schedule) &&
    typeof host.schedule === 'object' &&
    (host.schedule as WarSliderScheduleRule).autoStart
  ) {
    host.isScheduleAutoStarted = true;
    host.startSchedule(host.schedule as WarSliderScheduleRule);
  }
}

/** Executes startSchedule for the slider. */
export function handleStartSchedule(host: SliderHost, ruleOrIndex?: WarSliderScheduleRule | number): boolean {
  const rule = resolveScheduleRule(host, ruleOrIndex);
  if (!rule) return false;
  const durationMs = computeScheduleDuration(host, rule);
  if (durationMs <= 0) return false;

  handleClearScheduleTimers(host);
  host.activeScheduleRule = rule;
  host.scheduleReturnExternal =
    rule.returnTo !== undefined ? rule.returnTo : host.getValue();
  host.scheduleLabel = rule.label ?? '';
  host.scheduleTotalMs = durationMs;
  host.scheduleRemainingMs = durationMs;
  host.scheduleEndsAt = getCurrentTime(host) + durationMs;
  host.isScheduleActive = true;

  applyScheduleValue(host, rule);

  host.scheduleInterval = createScheduledInterval(host, () => {
    const rem = Math.max(0, host.scheduleEndsAt - getCurrentTime(host));
    host.scheduleRemainingMs = rem;
    if (rem <= 0) {
      handleCompleteSchedule(host);
    }
  }, Math.min(1000, Math.max(100, Math.floor(durationMs / 4))));

  host.scheduleTimer = createScheduledTimeout(host, () => {
    handleCompleteSchedule(host);
  }, durationMs);

  emitScheduleStart(host);
  return true;
}

/** Computes the schedule duration in milliseconds from a rule. */
function computeScheduleDuration(host: SliderHost, rule: WarSliderScheduleRule) {
  let durationMs =
    typeof rule.durationMs === 'number' && Number.isFinite(rule.durationMs)
      ? Math.max(0, rule.durationMs)
      : 0;
  if (durationMs <= 0 && rule.endAt !== undefined) {
    const endMs =
      rule.endAt instanceof Date
        ? rule.endAt.getTime()
        : typeof rule.endAt === 'number'
          ? rule.endAt
          : Date.parse(String(rule.endAt));
    const startMs =
      rule.startAt !== undefined
        ? rule.startAt instanceof Date
          ? rule.startAt.getTime()
          : typeof rule.startAt === 'number'
            ? rule.startAt
            : Date.parse(String(rule.startAt))
        : getCurrentTime(host);
    if (Number.isFinite(endMs) && Number.isFinite(startMs)) {
      durationMs = Math.max(0, endMs - startMs);
    }
  }
  return durationMs;
}

/** Applies the value defined by a schedule rule. */
function applyScheduleValue(host: SliderHost, rule: WarSliderScheduleRule) {
  if (rule.value !== undefined) {
    const parsed = host.parseExternalInput(rule.value);
    if (parsed !== null) {
      applyRawChange(host, parsed.raw, {
        programmatic: true,
        source: 'programmatic',
        cause: 'programmatic',
        emitInput: true,
        emitChange: true,
      });
    }
  }
}

/** Emits the schedule-start event and the active announcement. */
function emitScheduleStart(host: SliderHost) {
  host.dispatchEvent(
    new CustomEvent<WarSliderScheduleDetail>('war-slider-schedule-start', {
      detail: {
        active: true,
        value: host.getValue(),
        rawValue: host.internalRaw,
        returnTo: host.scheduleReturnExternal,
        remainingMs: host.scheduleRemainingMs,
        label: host.scheduleLabel,
      },
      bubbles: true,
      composed: true,
    }),
  );
  if (host.isConnected) {
    handleEnqueueAnnouncement(host, 
      'status',
      host.getMessage('sliderScheduleActive', {
        remaining: formatRemainingDuration(host.scheduleRemainingMs),
      }),
    );
  }
}

/** Executes completeSchedule for the slider. */
export function handleCompleteSchedule(host: SliderHost): void {
  if (!host.isScheduleActive) return;
  handleClearScheduleTimers(host);
  const returnVal = host.scheduleReturnExternal;
  const label = host.scheduleLabel;
  host.isScheduleActive = false;
  host.scheduleRemainingMs = 0;

  if (returnVal !== null && returnVal !== undefined) {
    const parsed = host.parseExternalInput(returnVal);
    if (parsed !== null) {
      applyRawChange(host, parsed.raw, {
        programmatic: true,
        source: 'programmatic',
        cause: 'programmatic',
        emitInput: true,
        emitChange: true,
      });
    }
  }
  host.dispatchEvent(
    new CustomEvent<WarSliderScheduleDetail>('war-slider-schedule-end', {
      detail: {
        active: false,
        value: host.getValue(),
        rawValue: host.internalRaw,
        returnTo: returnVal,
        remainingMs: 0,
        label,
      },
      bubbles: true,
      composed: true,
    }),
  );
  if (host.isConnected) {
    handleEnqueueAnnouncement(host, 
      'status',
      host.getMessage('sliderScheduleEnded', {
        value: host.getFormattedValue(true),
      }),
    );
  }
}

/** Executes cancelSchedule for the slider. */
export function handleCancelSchedule(host: SliderHost, revert = true): boolean {
  if (!host.isScheduleActive) return false;
  handleClearScheduleTimers(host);
  const returnVal = host.scheduleReturnExternal;
  const label = host.scheduleLabel;
  host.isScheduleActive = false;
  host.scheduleRemainingMs = 0;
  if (revert && returnVal !== null && returnVal !== undefined) {
    const parsed = host.parseExternalInput(returnVal);
    if (parsed !== null) {
      applyRawChange(host, parsed.raw, {
        programmatic: true,
        source: 'programmatic',
        cause: 'programmatic',
        emitInput: true,
        emitChange: true,
      });
    }
  }
  host.dispatchEvent(
    new CustomEvent<WarSliderScheduleDetail>('war-slider-schedule-cancel', {
      detail: {
        active: false,
        value: host.getValue(),
        rawValue: host.internalRaw,
        returnTo: returnVal,
        remainingMs: 0,
        label,
      },
      bubbles: true,
      composed: true,
    }),
  );
  return true;
}

/** Executes restartSchedule for the slider. */
export function handleRestartSchedule(host: SliderHost): boolean {
  const rule = host.activeScheduleRule ?? resolveScheduleRule(host, 0);
  if (!rule) return false;
  const prevReturn = host.isScheduleActive
    ? host.scheduleReturnExternal
    : rule.returnTo;
  const nextRule: WarSliderScheduleRule = {
    ...rule,
    returnTo: prevReturn ?? undefined,
  };
  return host.startSchedule(nextRule);
}

/** Executes getScheduleState for the slider. */
export function getScheduleState(host: SliderHost): WarSliderScheduleState {
  const remaining = host.isScheduleActive
    ? Math.max(0, host.scheduleEndsAt - getCurrentTime(host))
    : 0;
  return {
    active: host.isScheduleActive,
    remainingMs: remaining,
    totalMs: host.scheduleTotalMs,
    returnTo: host.scheduleReturnExternal,
    label: host.scheduleLabel,
    timeZone: host.activeScheduleRule?.timeZone ?? host.timeZone ?? '',
  };
}

/** Executes clearScheduleTimers for the slider. */
export function handleClearScheduleTimers(host: SliderHost): void {
  if (host.scheduleTimer !== null) {
    handleClearScheduledTimeout(host, host.scheduleTimer);
    host.scheduleTimer = null;
  }
  if (host.scheduleInterval !== null) {
    handleClearScheduledInterval(host, host.scheduleInterval);
    host.scheduleInterval = null;
  }
}
