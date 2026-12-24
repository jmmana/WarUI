import { getNormalizedMarks, getActiveZone } from './slider-scale-getters.js';
import { isNeutralUntouchedState, getBounds } from './slider-option-getters.js';
import { getEffectiveTooltipMode } from './slider-locale-props.js';
import { buildSliderTextAlternative, groupAnnouncementMessages, type WarSliderAnnounceLevel, type WarSliderAnnouncementCategory } from './slider-model.js';
import type { WarSliderAnnounceDetail } from './slider-feature-event-types.js';
import type { SliderHost } from './slider-host.js';
import { getTooltipText, formatRawValue } from './slider-format.js';
import { handleClearScheduledTimeout, createScheduledTimeout } from './slider-clock.js';

/** Computes the effectiveAnnounceLevel value for the slider. */
export function getEffectiveAnnounceLevel(host: SliderHost): WarSliderAnnounceLevel {
  if (
    host.announceLevel === 'off' ||
    host.announceLevel === 'minimal' ||
    host.announceLevel === 'normal' ||
    host.announceLevel === 'verbose'
  ) {
    return host.announceLevel;
  }
  return 'normal';
}

/** Executes clearAnnouncementTimers for the slider. */
export function handleClearAnnouncementTimers(host: SliderHost): void {
  if (host.announceBurstTimer !== null) {
    handleClearScheduledTimeout(host, host.announceBurstTimer);
    host.announceBurstTimer = null;
  }
  host.announceQueue = [];
}

/** Executes announceValueChangeIfEnabled for the slider. */
export function emitValueChangeAnnouncement(host: SliderHost): void {
  const level = getEffectiveAnnounceLevel(host);
  if (level === 'off') return;
  if (level === 'verbose') {
    host.handleAnnouncementEnqueue('value', host.describe());
    return;
  }
  if (host.announceChange) {
    host.handleAnnouncementEnqueue('value', host.getFormattedValue(true));
  }
}

/** Executes enqueueAnnouncement for the slider. */
export function handleEnqueueAnnouncement(host: SliderHost, category: WarSliderAnnouncementCategory, text: string,): void {
  const clean = text.trim();
  if (!clean) return;
  const level = getEffectiveAnnounceLevel(host);
  if (level === 'off') return;
  if (level === 'minimal' && category === 'status') return;
  if (level === 'minimal' && category === 'value' && !host.announceChange) {
    return;
  }
  if (!host.isConnected) return;

  host.announceQueue.push({ category, text: clean });
  if (host.announceBurstTimer !== null) {
    handleClearScheduledTimeout(host, host.announceBurstTimer);
  }
  host.announceBurstTimer = createScheduledTimeout(host, () => {
    emitAnnouncementBurst(host);
  }, 100);
}

/** Executes flushAnnouncementBurst for the slider. */
export function emitAnnouncementBurst(host: SliderHost): void {
  host.announceBurstTimer = null;
  const queue = host.announceQueue;
  host.announceQueue = [];
  if (queue.length === 0) return;

  const grouped = groupAnnouncementMessages(queue);
  if (!grouped) return;

  host.live.announce(grouped);
  host.dispatchEvent(
    new CustomEvent<WarSliderAnnounceDetail>('war-slider-announce', {
      detail: {
        message: grouped,
        level: getEffectiveAnnounceLevel(host),
        grouped: queue.length > 1,
        count: queue.length,
      },
      bubbles: true,
      composed: true,
    }),
  );
}

/** Executes announce for the slider. */
export function emitAnnouncement(host: SliderHost, message?: string): string {
  if (getEffectiveAnnounceLevel(host) === 'off') return '';
  const text =
    typeof message === 'string' && message.trim().length > 0
      ? message.trim()
      : getEffectiveAnnounceLevel(host) === 'verbose'
        ? host.describe()
        : host.getFormattedValue(true);
  if (!text) return '';
  host.handleAnnouncementEnqueue('custom', text);
  return text;
}

/** Executes resolveExternalAriaText for the slider. */
export function resolveExternalAriaText(host: SliderHost, ids: string | null | undefined): string {
  // The plain Node server render has no tree to look ids up in.
  if (!ids || typeof ShadowRoot === 'undefined') return '';
  const root = host.getRootNode();
  const scope: Document | ShadowRoot | null =
    root instanceof ShadowRoot || root instanceof Document
      ? root
      : host.ownerDocument;
  if (!scope) return '';
  const parts: string[] = [];
  for (const rawId of ids.trim().split(/\s+/)) {
    if (!rawId) continue;
    const el = scope.getElementById(rawId);
    const txt = el?.textContent?.trim();
    if (txt) parts.push(txt);
  }
  return parts.join(' ');
}

/** Executes getAccessibleName for the slider. */
export function getAccessibleName(host: SliderHost): string {
  if (host.ariaLabel?.trim()) return host.ariaLabel.trim();
  const externalLabel = resolveExternalAriaText(host, host.ariaLabelledby);
  if (externalLabel) return externalLabel;
  if (host.slottedLabelText) return host.slottedLabelText;
  if (host.label?.trim()) return host.label.trim();
  if (host.slottedHeaderText) return host.slottedHeaderText;
  const titleAttr = host.getAttribute('title')?.trim();
  if (titleAttr) return titleAttr;
  return host.getMessage('sliderField');
}

/** Executes describe for the slider. */
export function formatDescription(host: SliderHost): string {
  const { min, max } = getBounds(host);
  const name = host.getAccessibleName();
  const valueText = isNeutralUntouchedState(host)
    ? host.getMessage('sliderRatingUnselected')
    : host.getFormattedValue(true);
  const minText = formatRawValue(host, min, true);
  const maxText = formatRawValue(host, max, true);
  const summary = host.getMessage('sliderDescriptionSummary', {
    name,
    value: valueText,
    min: minText,
    max: maxText,
  });
  const tooltipText =
    getEffectiveTooltipMode(host) !== 'never' ? getTooltipText(host) : '';
  const extraNotes: string[] = [];
  const activeZone = getActiveZone(host);
  if (activeZone?.label) {
    extraNotes.push(
      host.getMessage('sliderZoneEntered', { zone: activeZone.label }),
    );
  }
  const externalDesc = resolveExternalAriaText(host, host.ariaDescribedby);
  if (externalDesc) extraNotes.push(externalDesc);

  return buildSliderTextAlternative({
    summary,
    marks: getNormalizedMarks(host),
    formatMarkValue: (raw) => formatRawValue(host, raw, false),
    marksTemplate: (marks) =>
      host.getMessage('sliderDescriptionMarks', { marks }),
    moreMarksTemplate: (marks, count) =>
      host.getMessage('sliderDescriptionMoreMarks', { marks, count }),
    noMarksLabel: host.getMessage('sliderDescriptionNoMarks'),
    tooltipText,
    tooltipTemplate: (tooltip) =>
      host.getMessage('sliderDescriptionTooltip', { tooltip }),
    extraNotes,
  });
}

/** Executes getAccessibleDescription for the slider. */
export function getAccessibleDescription(host: SliderHost): string {
  return host.describe();
}
