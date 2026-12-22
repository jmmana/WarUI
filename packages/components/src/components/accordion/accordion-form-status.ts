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

/** Returns the native form fields inside one section. */
function getSectionFields(accordion: WarAccordion, id: string): Field[] {
  const item = accordion.getItems().find((entry) => entry.value === id);
  return item
    ? [...item.querySelectorAll<Field>('input,select,textarea')]
    : [];
}

/** Derives the dirty, invalid and touched status of one section. */
function getSectionStatus(
  accordion: WarAccordion,
  baseline: Map<Field, string>,
  touched: Set<string>,
  id: string,
): WarAccordionSectionStatus {
  const list = getSectionFields(accordion, id);
  const errorCount = list.filter((field) => !field.validity.valid).length;
  return {
    dirty: list.some(
      (field) => (baseline.get(field) ?? '') !== fieldValue(field),
    ),
    invalid: errorCount > 0,
    touched: touched.has(id),
    errorCount,
  };
}

/** Restores every field to its captured baseline value. */
function getRestoreFields(baseline: Map<Field, string>): void {
  for (const [field, value] of baseline)
    if (
      field instanceof HTMLInputElement &&
      (field.type === 'checkbox' || field.type === 'radio')
    )
      field.checked = value === 'true';
    else field.value = value;
}

/** Returns the value of the section an event came from. */
function getEventSection(event: Event): string | undefined {
  return (event.target as Element | null)
    ?.closest?.('war-accordion-item')
    ?.getAttribute('value') ?? undefined;
}

/** Records the current value of every section field as its baseline. */
function getCaptureBaseline(accordion: WarAccordion, baseline: Map<Field, string>): void {
  baseline.clear();
  for (const item of accordion.getItems())
    for (const field of getSectionFields(accordion, item.value))
      baseline.set(field, fieldValue(field));
}

/** Mirrors the status of one section on its item header. */
function renderSection(
  accordion: WarAccordion,
  id: string,
  getStatus: (id: string) => WarAccordionSectionStatus,
  onChange?: (itemId: string, status: WarAccordionSectionStatus) => void,
): void {
  const item = accordion.getItems().find((entry) => entry.value === id);
  if (!item) return;
  const next = getStatus(id);
  item.toggleAttribute('data-dirty', next.dirty);
  item.toggleAttribute('data-touched', next.touched);
  item.errorCount = next.touched ? next.errorCount : 0;
  onChange?.(id, next);
}

/**
 * Optional utility, no form library dependency: derives dirty / invalid /
 * touched per section from the native fields inside each panel and mirrors it
 * on the item header (`data-dirty`, `data-touched`, `error-count`).
 */
export function getBindFormSection(
  accordion: WarAccordion,
  onSectionStatusChange?: (
    itemId: string,
    status: WarAccordionSectionStatus,
  ) => void,
): WarAccordionFormBinding {
  const baseline = new Map<Field, string>();
  const touched = new Set<string>();
  const status = (id: string): WarAccordionSectionStatus =>
    getSectionStatus(accordion, baseline, touched, id);
  const paint = (id: string): void =>
    renderSection(accordion, id, status, onSectionStatusChange);
  getCaptureBaseline(accordion, baseline);
  const onInput = (event: Event) => {
    const id = getEventSection(event);
    if (id) paint(id);
  };
  const onBlur = (event: Event) => {
    const id = getEventSection(event);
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
      getRestoreFields(baseline);
      for (const item of accordion.getItems()) paint(item.value);
    },
    destroy() {
      accordion.removeEventListener('input', onInput);
      accordion.removeEventListener('change', onInput);
      accordion.removeEventListener('focusout', onBlur);
    },
  };
}
export { getBindFormSection as bindFormSection };
