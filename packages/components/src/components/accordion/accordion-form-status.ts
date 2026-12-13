import type { WarAccordion } from './war-accordion.js';

export interface WarAccordionSectionStatus {
  dirty: boolean;
  invalid: boolean;
  touched: boolean;
  errorCount: number;
}
export interface WarAccordionFormBinding {
  status(itemId: string): WarAccordionSectionStatus;
  markAllTouched(): void;
  reset(): void;
  destroy(): void;
}

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
const fieldValue = (field: Field): string =>
  field instanceof HTMLInputElement &&
  (field.type === 'checkbox' || field.type === 'radio')
    ? String(field.checked)
    : field.value;

/**
 * Optional utility, no form library dependency: derives dirty / invalid /
 * touched per section from the native fields inside each panel and mirrors it
 * on the item header (`data-dirty`, `data-touched`, `error-count`).
 */
export function bindFormSection(
  accordion: WarAccordion,
  onSectionStatusChange?: (
    itemId: string,
    status: WarAccordionSectionStatus,
  ) => void,
): WarAccordionFormBinding {
  const baseline = new Map<Field, string>();
  const touched = new Set<string>();
  const fields = (id: string): Field[] => {
    const item = accordion.getItems().find((entry) => entry.value === id);
    return item
      ? [...item.querySelectorAll<Field>('input,select,textarea')]
      : [];
  };
  const status = (id: string): WarAccordionSectionStatus => {
    const list = fields(id);
    const errorCount = list.filter((field) => !field.validity.valid).length;
    return {
      dirty: list.some(
        (field) => (baseline.get(field) ?? '') !== fieldValue(field),
      ),
      invalid: errorCount > 0,
      touched: touched.has(id),
      errorCount,
    };
  };
  const paint = (id: string): void => {
    const item = accordion.getItems().find((entry) => entry.value === id);
    if (!item) return;
    const next = status(id);
    item.toggleAttribute('data-dirty', next.dirty);
    item.toggleAttribute('data-touched', next.touched);
    item.errorCount = next.touched ? next.errorCount : 0;
    onSectionStatusChange?.(id, next);
  };
  const itemOf = (event: Event): string | undefined =>
    (event.target as Element | null)
      ?.closest?.('war-accordion-item')
      ?.getAttribute('value') ?? undefined;
  const capture = () => {
    baseline.clear();
    for (const item of accordion.getItems())
      for (const field of fields(item.value))
        baseline.set(field, fieldValue(field));
  };
  capture();
  const onInput = (event: Event) => {
    const id = itemOf(event);
    if (id) paint(id);
  };
  const onBlur = (event: Event) => {
    const id = itemOf(event);
    if (!id) return;
    touched.add(id);
    paint(id);
  };
  accordion.addEventListener('input', onInput);
  accordion.addEventListener('change', onInput);
  accordion.addEventListener('focusout', onBlur);
  return {
    status,
    markAllTouched() {
      for (const item of accordion.getItems()) {
        touched.add(item.value);
        paint(item.value);
      }
    },
    reset() {
      touched.clear();
      for (const [field, value] of baseline)
        if (
          field instanceof HTMLInputElement &&
          (field.type === 'checkbox' || field.type === 'radio')
        )
          field.checked = value === 'true';
        else field.value = value;
      for (const item of accordion.getItems()) paint(item.value);
    },
    destroy() {
      accordion.removeEventListener('input', onInput);
      accordion.removeEventListener('change', onInput);
      accordion.removeEventListener('focusout', onBlur);
    },
  };
}
