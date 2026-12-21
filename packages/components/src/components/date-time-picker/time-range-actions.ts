import type { WarDateTimePicker } from './war-date-time-picker.js';
import { type WarTimePickerRangeOptions, getMinutesOption, parseRangeMinutes, type WarTimePickerRangeResult, type WarTimePickerRangeValue, DAY, DEFAULT_SHORTCUTS } from './time-range-types.js';
import { clockText } from './time-rules.js';
import { TimeRangeEvents } from './time-range-events.js';


/**
 * A headless controller for time ranges and multiple times. It binds two pickers (start and end)
 * or one picker (multiple mode), enforces linked, window, duration and blocked-interval rules, and
 * offers presets, shortcuts, announcements and a programmatic API.
 */
export class WarTimePickerRange extends TimeRangeEvents {
  constructor(
    startPicker: WarDateTimePicker,
    endPicker: WarDateTimePicker | undefined,
    options: WarTimePickerRangeOptions = {},
  ) {
    super(startPicker, endPicker, options);
    const min = getMinutesOption(this.options.minDuration);
    const max = getMinutesOption(this.options.maxDuration);
    if (min !== undefined && max !== undefined && max < min)
      console.warn(
        'WarTimePickerRange: maxDuration is below minDuration; the configuration is invalid.',
      );
    startPicker.addEventListener('war-value-change', this.onStart);
    endPicker?.addEventListener('war-value-change', this.onEnd);
    startPicker.addEventListener('keydown', this.onKey);
    endPicker?.addEventListener('keydown', this.onKey);
    startPicker.addEventListener('war-time-toggle', this.onToggle);
    endPicker?.addEventListener('war-slot-hover', this.onHover);
    this.applyConstraints();
    const d = this.options.defaultValue;
    if (d?.values)
      this.silently(() => {
        this.values = d
          .values!.map((v) => parseRangeMinutes(v)!)
          .filter((v) => v !== null);
        this.pushValues();
      });
    if (d?.start) this.setStart(d.start);
    if (d?.end) this.setEnd(d.end);
    if (this.options.announcements) {
      this.live = startPicker.ownerDocument.createElement('div');
      this.live.setAttribute('role', 'status');
      this.live.setAttribute(
        'aria-live',
        this.options.announcementPoliteness ?? 'polite',
      );
      this.live.setAttribute('part', 'range-live');
      startPicker.after(this.live);
    }
  }


  /** Sets both ends. */
  setRange(
    start: string,
    end: string,
  ): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    if (!this.isRange) return this.fail('modeMismatch');
    const s = parseRangeMinutes(start);
    const e = parseRangeMinutes(end);
    if (s === null || e === null) return this.fail('invalidTime');
    const sp = this.startProblem(s) ?? this.endProblem(e, s);
    if (sp) return this.fail(sp);
    this.start = s;
    this.end = e;
    this.put(this.startPicker, s);
    this.put(this.endPicker!, e);
    this.lastDuration = this.getDuration() ?? undefined;
    this.emitChange('api');
    return { ok: true, value: this.getValue() };
  }


  setStart(start: string): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    if (!this.isRange) return this.fail('modeMismatch');
    const s = parseRangeMinutes(start);
    if (s === null) return this.fail('invalidTime');
    const problem = this.startProblem(s);
    if (problem) return this.fail(problem);
    this.start = s;
    this.put(this.startPicker, s);
    if (this.end !== null && this.endProblem(this.end, s)) {
      this.end = null;
      this.put(this.endPicker!, null);
    }
    this.emitChange('api', 'start');
    return { ok: true, value: this.getValue() };
  }


  setEnd(end: string): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    if (!this.isRange) return this.fail('modeMismatch');
    const e = parseRangeMinutes(end);
    if (e === null) return this.fail('invalidTime');
    const problem = this.endProblem(e);
    if (problem) return this.fail(problem);
    this.end = e;
    this.put(this.endPicker!, e);
    this.lastDuration = this.getDuration() ?? undefined;
    this.emitChange('api', 'end');
    return { ok: true, value: this.getValue() };
  }


  /** Moves the whole range by minutes; blocked at the window bounds. */
  shiftRange(
    minutes: number,
  ): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    if (!this.isRange) return this.fail('modeMismatch');
    if (this.start === null || this.end === null)
      return this.fail('incomplete');
    const s = this.start + minutes;
    const e = this.end + minutes;
    if (s < 0 || e >= DAY || this.startProblem(s) || this.endProblem(e, s)) {
      this.say(minutes > 0 ? 'cannotMoveLater' : 'cannotMoveEarlier', {});
      return this.fail(minutes > 0 ? 'cannotMoveLater' : 'cannotMoveEarlier');
    }
    return this.setRange(clockText(s), clockText(e));
  }


  /** Clears the value. */
  clear(): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    this.start = null;
    this.end = null;
    this.values = [];
    this.put(this.startPicker, null);
    if (this.endPicker) this.put(this.endPicker, null);
    this.pushValues();
    this.emitChange('api');
    this.say('cleared', {});
    return { ok: true, value: this.getValue() };
  }


  /** Whether the minimum number of selections is missing (after the first blur). */
  get belowMinSelections(): boolean {
    return (
      this.touched && this.values.length < (this.options.minSelections ?? 0)
    );
  }


  /** The reason a time cannot be added now, for `aria-describedby` text. */
  reasonFor(time: string): string | undefined {
    const m = parseRangeMinutes(time);
    if (m === null) return undefined;
    return this.isRange ? this.endProblem(m) : this.multiProblem(m);
  }


  /** Chips with a remove button each. */
  renderChips(host: HTMLElement, renderChip?: (time: string) => string): void {
    host.replaceChildren();
    for (const time of this.getValues()) {
      const chip = host.ownerDocument.createElement('span');
      chip.dataset['chip'] = time;
      chip.textContent = renderChip?.(time) ?? time;
      const remove = host.ownerDocument.createElement('button');
      remove.type = 'button';
      remove.textContent = '×';
      remove.setAttribute('aria-label', `Remove ${renderChip?.(time) ?? time}`);
      remove.addEventListener('click', () => {
        this.removeTime(time);
        this.renderChips(host, renderChip);
      });
      chip.append(remove);
      host.append(chip);
    }
  }


  // ---- keyboard and announcements ----

  protected readonly onKey = (event: KeyboardEvent): void => {
    const map = this.options.keyboardShortcuts;
    if (map === false || !this.isRange) return;
    const chord = `${event.altKey ? 'Alt+' : ''}${event.ctrlKey ? 'Ctrl+' : ''}${event.shiftKey ? 'Shift+' : ''}${event.key}`;
    const command = { ...DEFAULT_SHORTCUTS, ...map }[chord];
    if (!command) return;
    event.preventDefault();
    const step = this.options.rangeShiftStep ?? 15;
    let result: WarTimePickerRangeResult | undefined;
    if (command === 'shiftLater') result = this.shiftRange(step);
    else if (command === 'shiftEarlier') result = this.shiftRange(-step);
    else if (command === 'extend' && this.end !== null)
      result = this.setEnd(clockText(this.end + step));
    else if (command === 'shrink' && this.end !== null)
      result = this.setEnd(clockText(this.end - step));
    else if (command === 'clear') result = this.clear();
    this.dispatch('keyboard-command', {
      command,
      chord,
      ok: result?.ok ?? false,
    });
  };


  /** Removes listeners and the live region. */
  destroy(): void {
    this.startPicker.removeEventListener('war-value-change', this.onStart);
    this.endPicker?.removeEventListener('war-value-change', this.onEnd);
    this.startPicker.removeEventListener('keydown', this.onKey);
    this.endPicker?.removeEventListener('keydown', this.onKey);
    this.startPicker.removeEventListener('war-time-toggle', this.onToggle);
    this.endPicker?.removeEventListener('war-slot-hover', this.onHover);
    if (this.announceTimer !== undefined) clearTimeout(this.announceTimer);
    this.live?.remove();
  }
}
