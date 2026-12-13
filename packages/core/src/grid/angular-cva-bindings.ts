export class GridSelectionControl {
  private value: readonly string[] = [];
  private disabled = false;
  touched = false;
  readonly emitted: (readonly string[])[] = [];
  private onChange: (v: readonly string[]) => void = (v) =>
    this.emitted.push(v);

  registerOnChange(fn: (v: readonly string[]) => void): void {
    this.onChange = (v) => {
      this.emitted.push(v);
      fn(v);
    };
  }

  /** writeValue sets the selection without emitting valueChanges. */
  writeValue(v: readonly string[] | null): void {
    this.value = v ?? [];
  }

  setDisabledState(disabled: boolean): void {
    this.disabled = disabled;
  }

  /** Pointer or keyboard selection is blocked while disabled. */
  select(key: string, via: 'pointer' | 'keyboard'): boolean {
    if (this.disabled) return false;
    void via;
    this.value = [...new Set([...this.value, key])];
    this.onChange(this.value);
    return true;
  }

  /** Touched is set when focus leaves the grid. */
  blur(): void {
    this.touched = true;
  }

  get selection(): readonly string[] {
    return this.value;
  }
}

/** Any existing CVA works as an editor without a wrapper: only the CVA contract is used. */
export interface GridCva<V> {
  writeValue(v: V): void;
  registerOnChange(fn: (v: V) => void): void;
}

export function gridUseCvaAsEditor<V>(
  cva: GridCva<V>,
  initial: V,
  onCommit: (v: V) => void,
): void {
  cva.writeValue(initial);
  cva.registerOnChange(onCommit);
}
