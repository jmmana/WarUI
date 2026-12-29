/** Dates picked in the date picker of the library, loaded when one shows. */
import { html, type TemplateResult } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { live } from 'lit/directives/live.js';
import {
  computeInstant,
  getDateFormat,
  getWallTime,
  parseStored,
} from './date-format.js';
import { getDirection } from './value-direction.js';
import { applyInput, type EditorProps } from './editor-render.js';
import type { GridContext } from './features/grid.js';
import type { PropertyRow } from './property-rows.js';

const getFormat = ({ host, locale }: GridContext, row: PropertyRow) =>
  getDateFormat(row.value, locale, {
    timeZone: host.timeZone,
    calendar: host.calendar,
  });

/**
 * True for a date the picker can show: the Gregorian calendar, and no format
 * or parser of the app.
 */
export function isPicked(context: GridContext, row: PropertyRow): boolean {
  if (row.type !== 'date' && row.type !== 'datetime') return false;
  // Its own texts have no key to show.
  if (context.host.showMessageKeys) return false;
  if (row.descriptor.dateFormat || context.host.dateParser) return false;
  return getFormat(context, row).resolvedOptions().calendar === 'gregory';
}

/** The value as the picker reads it: a day, or the wall clock of the zone. */
export function formatPickerValue(
  context: GridContext,
  row: PropertyRow,
): string {
  const { value, type } = row;
  if (row.mixed) return '';
  if (typeof value === 'string' && value.length === 10) return value;
  const date = parseStored(value);
  if (!date) return '';
  const zone = getFormat(context, row).resolvedOptions().timeZone;
  const wall = new Date(getWallTime(date, zone)).toISOString();
  return wall.slice(0, type === 'date' ? 10 : 16);
}

/** What was picked, in the form the value had. */
export function parsePickerValue(
  context: GridContext,
  row: PropertyRow,
  picked: string,
): unknown {
  if (!picked) return null;
  const before = row.value;
  if (row.type === 'date' && String(before).length === 10) return picked;
  const zone = getFormat(context, row).resolvedOptions().timeZone;
  const [day, time = '00:00'] = picked.split('T');
  const date = computeInstant(Date.parse(`${day}T${time}Z`), zone);
  if (before instanceof Date) return date;
  return typeof before === 'number' ? date.getTime() : date.toISOString();
}

/** The events of the picker end here: the grid says its own. */
const handleInnerEvent = (event: Event) => event.stopPropagation();

/** The date picker of a date or date and time row. */
export function renderPicker(props: EditorProps): TemplateResult {
  const { context, row, tab, locked, errorId, disabled } = props;
  void import('../date-picker/full.js');
  return html`<span
    class="picker"
    @war-before-change=${handleInnerEvent}
    @war-input=${handleInnerEvent}
    @war-date-change=${handleInnerEvent}
    @war-time-change=${handleInnerEvent}
    @war-invalid=${handleInnerEvent}
    @war-open-change=${handleInnerEvent}
    ><war-date-picker
      part="editor"
      lang=${context.locale}
      dir=${ifDefined(getDirection(row, '') || undefined)}
      mode=${row.type === 'date' ? 'date' : 'datetime'}
      label=${row.label}
      tabindex=${tab}
      aria-describedby=${ifDefined(props.describedBy)}
      aria-invalid=${errorId ? 'true' : 'false'}
      ?readonly=${locked}
      ?disabled=${disabled}
      .firstDayOfWeek=${context.host.firstDayOfWeek}
      .value=${live(formatPickerValue(context, row))}
      @war-change=${(event: CustomEvent<{ value: string }>) => {
        event.stopPropagation();
        const next = parsePickerValue(context, row, event.detail.value);
        applyInput(props, next);
      }}
    ></war-date-picker
  ></span>`;
}
