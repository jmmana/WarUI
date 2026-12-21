import { parseRangeMinutes, type WarTimePickerRangePreset, DEFAULT_PRESETS, type WarTimePickerRangeResult, type WarTimePickerRangeValue } from './time-range-types.js';
import { TimeRangeChanges } from './time-range-changes.js';


/** Form binding, validity messages and presets of the time range controller. */
export class TimeRangeForm extends TimeRangeChanges {
  /** The first problem as text, for an error message. */
  errorMessage(): string {
    const v = this.validity();
    if (v.valid) return '';
    if (v.custom) return this.custom ?? '';
    const key = v.startMissing
      ? 'startMissing'
      : v.endMissing
        ? 'endMissing'
        : v.belowMinDuration
          ? 'belowMinDuration'
          : v.aboveMaxDuration
            ? 'aboveMaxDuration'
            : 'outOfBounds';
    return this.options.messages?.[key] ?? key;
  }


  /** Focuses the first invalid picker; returns false when the range is valid. */
  reportValidity(): boolean {
    const v = this.validity();
    if (v.valid) return true;
    const first =
      v.startMissing || v.outOfBounds
        ? this.startPicker
        : (this.endPicker ?? this.startPicker);
    first.focus();
    this.dispatch('validity-change', { validity: v });
    return false;
  }


  /** The form fields of the range: two named fields, or one `start/end` interval. */
  serialize(shape: 'fields' | 'interval' = 'fields'): [string, string][] {
    const v = this.getValue();
    if (!this.isRange)
      return this.getValues().map((t) => [
        this.options.name ?? this.options.startName ?? 'time',
        t,
      ]);
    if (v.start === null && v.end === null) return [];
    if (shape === 'interval')
      return [
        [this.options.name ?? 'range', `${v.start ?? ''}/${v.end ?? ''}`],
      ];
    return [
      [
        this.options.startName ?? `${this.options.name ?? 'range'}-start`,
        v.start ?? '',
      ],
      [
        this.options.endName ?? `${this.options.name ?? 'range'}-end`,
        v.end ?? '',
      ],
    ];
  }


  /** Adds the fields to a form on submit and restores the default on reset. */
  attachForm(
    form: HTMLFormElement,
    shape: 'fields' | 'interval' = 'fields',
  ): () => void {
    const onData = (e: Event): void => {
      for (const [name, value] of this.serialize(shape))
        (e as FormDataEvent).formData.append(name, value);
    };
    const onReset = (): void => {
      this.reset();
    };
    const onInvalid = (): void => {
      this.reportValidity();
    };
    form.addEventListener('formdata', onData);
    form.addEventListener('reset', onReset);
    form.addEventListener('submit', (e) => {
      if (!this.validity().valid) {
        e.preventDefault();
        onInvalid();
      }
    });
    return () => {
      form.removeEventListener('formdata', onData);
      form.removeEventListener('reset', onReset);
    };
  }


  /** Restores the default value. */
  reset(): void {
    const d = this.options.defaultValue;
    this.silently(() => {
      this.start = parseRangeMinutes(d?.start);
      this.end = parseRangeMinutes(d?.end);
      this.values = (d?.values ?? [])
        .map((v) => parseRangeMinutes(v)!)
        .filter((v) => v !== null);
      this.put(this.startPicker, this.start);
      if (this.endPicker) this.put(this.endPicker, this.end);
      this.pushValues();
    });
    this.emitChange('api');
  }


  // ---- presets ----

  protected presetRange(
    preset: WarTimePickerRangePreset,
  ): { start: number; end: number } | undefined {
    const raw = preset.resolve
      ? preset.resolve(this.options.now?.() ?? new Date())
      : preset.range;
    if (!raw) return undefined;
    const step = Math.max(1, this.endPicker?.minuteStep ?? 1);
    const snap = (t: string): number =>
      Math.round((parseRangeMinutes(t) ?? 0) / step) * step;
    return { start: snap(raw.start), end: snap(raw.end) };
  }


  /** The presets in use. */
  presetList(): WarTimePickerRangePreset[] {
    return (this.options.presets ?? DEFAULT_PRESETS).map((p) => ({
      ...p,
      label: this.options.messages?.[`preset.${p.id}`] ?? p.label ?? p.id,
    }));
  }


  /** Whether a preset can be applied and whether the value matches it. */
  presetState(id: string): { disabled: boolean; active: boolean } {
    const preset = this.presetList().find((p) => p.id === id);
    const r = preset ? this.presetRange(preset) : undefined;
    if (!r) return { disabled: true, active: false };
    const disabled =
      this.startProblem(r.start) !== undefined ||
      this.endProblem(r.end, r.start) !== undefined;
    return { disabled, active: this.start === r.start && this.end === r.end };
  }


  /** Applies a preset in one change. */
  applyPreset(id: string): WarTimePickerRangeResult<WarTimePickerRangeValue> {
    if (!this.isRange) return { ok: false, error: 'modeMismatch' };
    const preset = this.presetList().find((p) => p.id === id);
    const r = preset ? this.presetRange(preset) : undefined;
    if (!preset || !r) return { ok: false, error: 'unknownPreset' };
    if (this.presetState(id).disabled)
      return { ok: false, error: 'presetNotAllowed' };
    this.start = r.start;
    this.end = r.end;
    this.put(this.startPicker, r.start);
    this.put(this.endPicker!, r.end);
    this.lastDuration = this.getDuration() ?? undefined;
    this.dispatch('preset-select', { id });
    this.emitChange('api');
    this.say('preset', { label: preset.label ?? id });
    return { ok: true, value: this.getValue() };
  }


  /** Buttons for the presets, with `aria-pressed` and a described-by description. */
  renderPresets(host: HTMLElement): void {
    host.replaceChildren();
    for (const preset of this.presetList()) {
      const button = host.ownerDocument.createElement('button');
      button.type = 'button';
      button.textContent = preset.label ?? preset.id;
      button.dataset['preset'] = preset.id;
      const state = this.presetState(preset.id);
      button.disabled = state.disabled;
      button.setAttribute('aria-pressed', state.active ? 'true' : 'false');
      if (preset.description) {
        const note = host.ownerDocument.createElement('span');
        note.id = `preset-${preset.id}-note`;
        note.hidden = true;
        note.textContent = preset.description;
        button.setAttribute('aria-describedby', note.id);
        host.append(note);
      }
      button.addEventListener('click', () => {
        this.applyPreset(preset.id);
        this.renderPresets(host);
      });
      host.append(button);
    }
  }
}
