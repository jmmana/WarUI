import { WarCascadingSelect } from './war-cascading-select.js';

export const geo = [
  {
    value: 'co',
    label: 'Colombia',
    children: [
      {
        value: 'ant',
        label: 'Antioquia',
        children: [
          { value: 'med', label: 'Medellín' },
          { value: 'env', label: 'Envigado' },
        ],
      },
      {
        value: 'cun',
        label: 'Cundinamarca',
        children: [{ value: 'bog', label: 'Bogotá' }],
      },
    ],
  },
  {
    value: 'mx',
    label: 'México',
    children: [
      {
        value: 'jal',
        label: 'Jalisco',
        children: [{ value: 'gdl', label: 'Guadalajara' }],
      },
    ],
  },
  {
    value: 'xx',
    label: 'Disabled land',
    disabled: true,
    disabledReason: 'Closed',
  },
];

export async function cascadingSelectMake(
  props: Record<string, unknown> = {},
  options: readonly unknown[] = geo,
): Promise<WarCascadingSelect> {
  const element = document.createElement('war-cascading-select');
  element.options = options;
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}

export const cascadingSelectPart = (
  el: Element,
  selector: string,
): HTMLElement | null =>
  el.shadowRoot?.querySelector<HTMLElement>(selector) ?? null;

export const cascadingSelectAll = (
  el: Element,
  selector: string,
): HTMLElement[] => [
  ...(el.shadowRoot?.querySelectorAll<HTMLElement>(selector) ?? []),
];

export const cascadingSelectOption = (
  el: Element,
  label: string,
): HTMLElement | undefined =>
  cascadingSelectAll(el, '.option').find((o) =>
    o.querySelector('.label')?.textContent?.trim().startsWith(label),
  );

export async function cascadingSelectKey(
  el: WarCascadingSelect,
  key: string,
  target = '.field',
): Promise<void> {
  const node =
    cascadingSelectPart(el, target) ?? cascadingSelectPart(el, '.popup')!;
  node.dispatchEvent(
    new KeyboardEvent('keydown', { key, bubbles: true, composed: true }),
  );
  await el.updateComplete;
}

export async function cascadingSelectClick(
  el: WarCascadingSelect,
  label: string,
): Promise<void> {
  cascadingSelectOption(el, label)?.click();
  await el.updateComplete;
}
