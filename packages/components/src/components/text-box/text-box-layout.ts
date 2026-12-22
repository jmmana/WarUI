/**
 * Form wide layout defaults: any ancestor may declare `data-war-label-placement`,
 * `data-war-density`, `data-war-size`, `data-war-variant` or `data-war-label-width`.
 */
// attribute, ancestor source, property, built-in value
const defaults = [
  ['label-placement', 'data-war-label-placement', 'labelPlacement', 'top'],
  ['density', 'data-war-density', 'density', 'standard'],
  ['size', 'data-war-size', 'size', 'md'],
  ['variant', 'data-war-variant', 'variant', 'outlined'],
  ['label-width', 'data-war-label-width', 'labelWidth', ''],
] as const;

export function inherited(field: HTMLElement): void {
  const values = field as unknown as Record<string, unknown>;
  for (const [attribute, source, property, builtIn] of defaults) {
    if (field.hasAttribute(attribute) || values[property] !== builtIn) continue;
    const value = field.closest(`[${source}]`)?.getAttribute(source);
    if (value) field.setAttribute(attribute, value);
  }
}

export function resolvePlacement(placement: string, narrow: boolean): string {
  return narrow && (placement === 'left' || placement === 'inline')
    ? 'top'
    : placement;
}

/** Gives every field under `data-war-align-labels` the widest label column. @exception default-path */
export function alignLabels(field: HTMLElement): void {
  const group = field.closest('[data-war-align-labels]');
  if (!group) return;
  const fields = [...group.querySelectorAll<HTMLElement>('war-text-box')];
  const widest = Math.max(
    0,
    ...fields.map(
      (item) => item.shadowRoot?.querySelector('label')?.scrollWidth ?? 0,
    ),
  );
  if (!widest) return;
  for (const item of fields)
    item.shadowRoot
      ?.querySelector<HTMLElement>('.root')
      ?.style.setProperty('--war-textbox-label-width', `${widest}px`);
}
