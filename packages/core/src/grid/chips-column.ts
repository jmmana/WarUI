/** Splits chip-list values into visible chips and an overflow count. */
export function layoutGridChips(
  values: readonly string[],
  maxVisible = 3,
  getLabel: (v: string) => string = (v) => v,
) {
  return {
    visible: values.slice(0, maxVisible).map(getLabel),
    overflow: Math.max(0, values.length - maxVisible),
    title: values.map(getLabel).join(', '),
  };
}

/** Multi-value editing: toggles a chip and restricts it to the options when given. */
export function toggleGridChip(
  values: readonly string[],
  chip: string,
  options?: readonly string[],
): string[] {
  if (options && !options.includes(chip)) return [...values];
  return values.includes(chip)
    ? values.filter((v) => v !== chip)
    : [...values, chip];
}
