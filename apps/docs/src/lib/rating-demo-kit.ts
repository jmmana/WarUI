export type RatingEl = HTMLElement & {
  value: number | null;
  max: number;
  readonly: boolean;
  disabled: boolean;
  getValue(): number;
  setValue(value: number): void;
  clear(): void;
};

/** Adds one button per entry in a bar below the rating. */
export function buttons(
  element: HTMLElement,
  entries: readonly (readonly [string, () => void])[],
): void {
  const doc = element.ownerDocument;
  const bar = doc.createElement('div');
  for (const [text, run] of entries) {
    const button = doc.createElement('button');
    button.type = 'button';
    button.textContent = text;
    button.addEventListener('click', run);
    bar.append(button);
  }
  element.parentElement?.append(bar);
}

/** Adds a live `<output>` line (counter or readout) below the rating. */
export function readout(element: HTMLElement): (text: string) => void {
  const line = element.ownerDocument.createElement('output');
  line.style.display = 'block';
  element.parentElement?.append(line);
  return (text) => {
    line.textContent = text;
  };
}
