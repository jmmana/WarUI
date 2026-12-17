import { MaskedInputBaseLifecycle } from './masked-input-base-lifecycle.js';
import type { WarMaskedInputPreset, WarMaskedInputPresetContext } from './mask-presets.js';
import type { WarMaskedInputState, WarMaskedInputStorage, WarMaskedInputDefinition, WarMaskedInputSnapshot } from './masked-input-types.js';
import { getMaskedInputHost } from './masked-input-host.js';
import { spec, context, guard, maskOptions, run, clean, rewrites, maskHint, shownText, brand, phoneRegion } from './masked-input-format.js';
import { now, errorState, rawValue, typedValue, maskComplete, completion, formValue, setMask, setCaret, undo, redo, describeMask, exampleValue, textAlternative, describeChanges, toDefinition, fromDefinition, getState, eventLog, getStats, getDiagnostics, clearDraft, storage, saveDraft, restoreDraft, trackEdit, locked, tick } from './masked-input-value.js';
import { neighbour, feed, onKey, deleteBack, stepGroup, onPaste, onCopy } from './masked-input-keyboard.js';
import type { WarMaskedInput } from './war-masked-input.js';

/** Delegadores de valor, teclado, portapapeles, borradores y diagnóstico de `WarMaskedInput`. */
export class MaskedInputBaseBehavior extends MaskedInputBaseLifecycle {
  private get spec(): WarMaskedInputPreset | undefined { return spec(getMaskedInputHost(this)); }

  private get context(): WarMaskedInputPresetContext { return context(getMaskedInputHost(this)); }

  private get now(): number { return now(getMaskedInputHost(this)); }

  /** Message of the last host function that threw. */
  get errorState(): string { return errorState(getMaskedInputHost(this)); }

  private get maskOptions() { return maskOptions(getMaskedInputHost(this)); }

  protected override get rewrites(): boolean { return rewrites(getMaskedInputHost(this)); }

  protected override get maskHint(): string | undefined { return maskHint(getMaskedInputHost(this)); }

  protected override get shownText(): string { return shownText(getMaskedInputHost(this)); }

  /** The characters typed into placeholders, without literals. */
  override get rawValue(): string { return rawValue(getMaskedInputHost(this)); }

  /** A number, `Date` or normalised string, depending on the preset. */
  get typedValue(): unknown { return typedValue(getMaskedInputHost(this)); }

  override get maskComplete(): boolean { return maskComplete(getMaskedInputHost(this)); }

  get completion(): WarMaskedInputState { return completion(getMaskedInputHost(this)); }

  /** Detected card brand, or an empty string. */
  get brand(): string { return brand(getMaskedInputHost(this)); }

  /** Detected or chosen phone country. */
  get phoneRegion(): string { return phoneRegion(getMaskedInputHost(this)); }

  override get errors(): string[] {
    const own = super.errors;
    if (!this.value || !this.maskComplete) return own;
    const check = this.spec?.validate;
    return [
      ...own,
      ...(check
        ? [getMaskedInputHost(this).guard(() => check(this.value, this.rawValue, this.context), '')]
        : []),
      ...(getMaskedInputHost(this).validators ?? []).map((rule) =>
        getMaskedInputHost(this).guard(() => rule(this.value, this.rawValue), ''),
      ),
    ].filter((item): item is string => Boolean(item));
  }

  protected override get formValue(): string { return formValue(getMaskedInputHost(this)); }

  /**
   * Sets the value through the mask. `history: true` keeps it undoable,
   * `emit: true` fires the events.
   */
  override setValue(
    next: string,
    options: { emit?: boolean; history?: boolean } = {},
  ): void {
    if (!getMaskedInputHost(this).stepping) {
      if (options.history) {
        this.history.push(this.value);
        this.future = [];
      } else if (!options.emit) {
        this.history = [];
        this.future = [];
      }
    }
    super.setValue(
      next && this.rewrites ? getMaskedInputHost(this).run(getMaskedInputHost(this).clean(next)).display : next,
      options,
    );
  }

  setMask(mask: string): void { setMask(getMaskedInputHost(this), mask); }

  /** Places the caret after the given number of typed characters. */
  setCaret(characters: number): void { setCaret(getMaskedInputHost(this), characters); }

  undo(): void { undo(getMaskedInputHost(this)); }

  redo(): void { redo(getMaskedInputHost(this)); }

  protected override step(redo: boolean): void {
    getMaskedInputHost(this).stepping = true;
    getMaskedInputHost(this).lastEdit = -Infinity;
    super.step(redo);
    getMaskedInputHost(this).stepping = false;
  }

  /** Plain words explanation of the current mask. */
  describeMask(): string { return describeMask(getMaskedInputHost(this)); }

  /** An invented value that fits the current mask. */
  exampleValue(): string { return exampleValue(getMaskedInputHost(this)); }

  /** The value as a sentence, for people who cannot see the field. */
  get textAlternative(): string { return textAlternative(getMaskedInputHost(this)); }

  /** What the last edit changed, in words. */
  describeChanges(): string { return describeChanges(getMaskedInputHost(this)); }

  toDefinition(): WarMaskedInputDefinition { return toDefinition(getMaskedInputHost(this)); }

  fromDefinition(definition: Partial<WarMaskedInputDefinition>): void { fromDefinition(getMaskedInputHost(this), definition); }

  getState(): WarMaskedInputSnapshot { return getState(getMaskedInputHost(this)); }

  /** Names of the last 20 events the field emitted. */
  get eventLog(): readonly string[] { return eventLog(getMaskedInputHost(this)); }

  getStats(): Readonly< Record<'focus' | 'blur' | 'complete' | 'reject', number> > { return getStats(getMaskedInputHost(this)); }

  getDiagnostics(): Record<string, unknown> { return getDiagnostics(getMaskedInputHost(this)); }

  clearDraft(): void { clearDraft(getMaskedInputHost(this)); }

  private get storage(): WarMaskedInputStorage | undefined { return storage(getMaskedInputHost(this)); }

  private saveDraft(): void { saveDraft(getMaskedInputHost(this)); }

  private restoreDraft(): void { restoreDraft(getMaskedInputHost(this)); }

  protected override emit<T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean },
  ): boolean {
    getMaskedInputHost(this).log = [...getMaskedInputHost(this).log.slice(-19), `war-${name}`];
    if (name === 'input') this.trackEdit((detail as { value: string }).value);
    if (name === 'value-change' || name === 'change') this.saveDraft();
    const extended =
      name === 'input' || name === 'value-change' || name === 'change'
        ? ({
            ...(detail as object),
            raw: this.rawValue,
            typed: this.typedValue,
          } as T)
        : detail;
    return super.emit<T>(name, extended, options);
  }

  private trackEdit(value: string): void { trackEdit(getMaskedInputHost(this), value); }

  private neighbour(offset: number): WarMaskedInput | undefined { return neighbour(getMaskedInputHost(this), offset); }

  private feed(input: HTMLInputElement): void { feed(getMaskedInputHost(this), input); }

  private onKey(event: KeyboardEvent): void { onKey(getMaskedInputHost(this), event); }

  /** Removes the typed character (or group) before the caret, skipping literals. */
  private deleteBack(input: HTMLInputElement, start: number, group: boolean,): boolean { return deleteBack(getMaskedInputHost(this), input, start, group); }

  private stepGroup(input: HTMLInputElement, caret: number, delta: number,): boolean { return stepGroup(getMaskedInputHost(this), input, caret, delta); }

  private onPaste(event: ClipboardEvent): void { onPaste(getMaskedInputHost(this), event); }

  private onCopy(event: ClipboardEvent): void { onCopy(getMaskedInputHost(this), event); }

  private get locked(): boolean { return locked(getMaskedInputHost(this)); }

  private tick = (): void => tick(getMaskedInputHost(this));
}
