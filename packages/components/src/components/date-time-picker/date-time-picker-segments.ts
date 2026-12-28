import { handlePanelCall } from './date-time-picker-panel-loader.js';
import type { SegmentKind } from '@warlockcode/warui-core/datetime/segments';
import type { WarDateTimeFocusTarget } from './api.js';
import type { DateTimePickerHost } from './date-time-picker-host.js';
import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { handleEnsureEditor } from './date-time-picker-segment-editor.js';
import { getNative, handleAccessibleName } from './date-time-picker-native-input.js';
import { handleSegmentName, handleSpokenSegment } from './date-time-picker-segment-speech.js';
import { handleApi } from './date-time-picker-api-events.js';
import { syncRefresh } from './date-time-picker-form-state.js';
import { handleEndWaiting } from './date-time-picker-segment-wait.js';

/** Makes the focused segment the active one, ending the wait on another. */
function handleSegmentFocus(host: DateTimePickerHost, e: NonNullable<ReturnType<typeof handleEnsureEditor>>, i: number, focusEvent: FocusEvent): void {
  if (host.selectOnFocus) host.selectSegmentText(focusEvent);
  if (e.active === i) return;
  handleEndWaiting(host);
  e.focus(i);
  host.segTick++;
}

/** Renders one segment, or a separator, of the typed date. */
function renderSegment(
  host: DateTimePickerHost,
  e: NonNullable<ReturnType<typeof handleEnsureEditor>>,
  s: NonNullable<ReturnType<typeof handleEnsureEditor>>['segments'][number],
  i: number,
  activeIndex: number,
  editable: boolean,
) {
  if (s.literal)
    return html`<span part="separator" aria-hidden="true"
      >${s.token}</span
    >`;
  const value = s.kind ? e.values[s.kind] : undefined;
  const text = e.segmentText(i);
  const active = i === activeIndex;
  const tabbable = host.tabNavigatesSegments || active;
  const month = s.kind === 'month' || s.kind === 'monthName';
  const aria = handleSpokenSegment(host, s.kind, value, text, e.segments, (k) =>
    e.segmentText(k));
  return html`<span
    part="segment"
    data-select-on-focus=${ifDefined(host.selectOnFocus ? 'true' : undefined)}
    role="spinbutton"
    data-index=${i}
    data-kind=${ifDefined(s.kind)}
    ?data-active=${active}
    ?data-empty=${value === undefined}
    tabindex=${tabbable && !host.off ? '0' : '-1'}
    aria-label=${handleSegmentName(host, s.kind)}
    aria-valuemin=${s.min}
    aria-valuemax=${s.max}
    aria-valuenow=${ifDefined(value)}
    aria-valuetext=${aria}
    aria-readonly=${ifDefined(editable ? undefined : 'true')}
    aria-disabled=${ifDefined(host.off ? 'true' : undefined)}
    aria-required=${ifDefined(host.required ? 'true' : undefined)}
    @keydown=${host.onSegmentKey}
    @focus=${(focusEvent: FocusEvent) => handleSegmentFocus(host, e, i, focusEvent)}
    @mousedown=${() => {
      handleEndWaiting(host);
      e.focus(i);
    }}
    >${month && s.kind === 'month' ? text : text}</span
  >`;
}

/** Executes renderSegments for WarDateTimePicker. */
export function renderSegments(host: DateTimePickerHost, invalid: boolean, describedBy: string | undefined) {
  const e = handleEnsureEditor(host);
  if (!e) return nothing;
  const editable = !host.locked && host.inputEditable && host.allowTyping;
  const activeIndex = e.editable().includes(e.active)
    ? e.active
    : (e.editable()[0] ?? 0);
  return html`<div
    part="input segments"
    role="group"
    dir=${ifDefined(host.segmentDirection === 'ltr' || host.segmentDirection === 'rtl' ? host.segmentDirection : undefined)}
    aria-label=${ifDefined(handleAccessibleName(host))}
    aria-describedby=${ifDefined(describedBy)}
    aria-invalid=${ifDefined(invalid ? 'true' : undefined)}
    data-segment-count=${e.editable().length}
    @paste=${host.onPaste}
    @focusout=${host.onSegmentBlur}
    @click=${host.onInputClick}
  >
    ${e.segments.map((s, i) => renderSegment(host, e, s, i, activeIndex, editable))}
  </div>`;
}

/** Executes enterParts for WarDateTimePicker. */
export function handleEnterParts(host: DateTimePickerHost, parts: { year?: number; month?: number; day?: number; hour?: number; minute?: number; second?: number; millisecond?: number; }): boolean {
  const model = handleApi(host, 'enterParts');
  const ms = model.completeParts(parts);
  if (ms === undefined) return false;
  const changed = model.input(ms, { source: 'typing' });
  host.editing = undefined;
  syncRefresh(host);
  return changed;
}

/** Executes focusPart for WarDateTimePicker. */
export function focusPart(host: DateTimePickerHost, target: WarDateTimeFocusTarget = 'input'): boolean {
  const root = host.shadowRoot;
  const node =
    target === 'input'
      ? root?.querySelector<HTMLElement>('[part=input]')
      : target === 'today'
        ? root?.querySelector<HTMLElement>('[part=today]')
        : target === 'clear'
          ? root?.querySelector<HTMLElement>('[part=clear]')
          : root?.querySelector<HTMLElement>('[part=panel]');
  node?.focus();
  const hidden = host.hasAttribute('data-panel-pending');
  if ((!node || hidden) && handlePanelCall(host, () => focusPart(host, target)))
    return true;
  return node !== null && node !== undefined;
}

/** Computes segmented for WarDateTimePicker. */
export function getSegmented(host: DateTimePickerHost): boolean {
  return (host.inputMode === 'segments' || !!host.segmentedInput) && !getNative(host);
}

/** Computes partialState for WarDateTimePicker. */
export function getPartialState(host: DateTimePickerHost): Record<string, number | null> {
  return handleEnsureEditor(host)?.partial() ?? {};
}

/** Computes isComplete for WarDateTimePicker. */
export function isComplete(host: DateTimePickerHost): boolean {
  return handleEnsureEditor(host)?.complete ?? host.model?.ms !== null;
}

/** Computes activeSegment for WarDateTimePicker. */
export function getActiveSegment(host: DateTimePickerHost): string | undefined {
  const e = host.editor;
  return e?.activeSegment?.kind;
}

/** Executes focusSegment for WarDateTimePicker. */
export function focusSegment(host: DateTimePickerHost, kind: SegmentKind): boolean {
  const e = handleEnsureEditor(host);
  if (!e || !e.focusKind(kind)) return false;
  if (host.hasAttribute('data-panel-pending'))
    handlePanelCall(host, () => focusSegment(host, kind));
  host.segTick++;
  host.pendingSegmentFocus = true;
  return true;
}
