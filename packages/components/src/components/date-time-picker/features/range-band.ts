/**
 * The band of a drawn range: its styles, the preview event and the end of the
 * preview when the pointer leaves the days or Escape is pressed.
 * Roadmap IDs: DATE-A14-F08, F09.
 */
import type { ReactiveController } from 'lit';
import { isoDay } from '../day-rules.js';
import type { DateTimePickerHost } from '../date-time-picker-host.js';
import { adoptPartStyles, pickerParts } from '../plugins.js';
import { rangeBandStyles } from '../range-band-styles.js';
import type { WarDateTimePicker } from '../war-date-time-picker.js';

/** The tentative range: from the picked day to the hovered or focused one, in calendar order. */
function getPreview(host: DateTimePickerHost): { start: string; end: string } | null {
  const { start, end } = host.rangeValue ?? {};
  if (!start || end || host.hoverWall === undefined) return null;
  const other = isoDay(host.hoverWall);
  return other < start ? { start: other, end: start } : { start, end: other };
}

/** Removes the tentative range. */
function setNoPreview(host: DateTimePickerHost): void {
  if (host.hoverWall === undefined) return;
  host.hoverWall = undefined;
  host.requestUpdate();
}

/** Ends the preview when the pointer goes from a day grid to anything else. */
function handlePointerOut(host: DateTimePickerHost, event: PointerEvent): void {
  const from = (event.target as Element).closest?.('[role=grid]');
  const to = (event.relatedTarget as Element | null)?.closest?.('[role=grid]');
  if (from && !to) setNoPreview(host);
}

/** Draws the band and reports the preview of one picker. */
export function createController(element: WarDateTimePicker): ReactiveController {
  const host = element as unknown as DateTimePickerHost;
  let told = 'null';
  let isListening = false;
  return {
    hostUpdated(): void {
      // The theme plugin already carries these rules, in their place among its own.
      if (!host.unstyled && !pickerParts.styles) adoptPartStyles(element.renderRoot as ShadowRoot, rangeBandStyles);
      if (!isListening) {
        isListening = true;
        element.renderRoot.addEventListener('pointerout', (event) => handlePointerOut(host, event as PointerEvent));
        element.addEventListener('keydown', (event) => { if (event.key === 'Escape') setNoPreview(host); }, true);
      }
      const preview = getPreview(host);
      const next = JSON.stringify(preview);
      if (next === told) return;
      told = next;
      host.emit('range-preview', preview);
    },
  };
}
