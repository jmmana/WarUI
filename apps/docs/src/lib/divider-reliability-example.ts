import type { WarDivider } from '@warlockcode/warui';
import { dividerExample, dividerSource } from './divider-example.js';
import type { Control, Example } from './examples.js';

export { check, choice } from './element-example.js';
export {
  dividerReferenceStates,
  formatDividerDiagnostics,
} from '@warlockcode/warui';

export const slider = (
  name: string,
  label: string,
  value: number,
  min: number,
  max: number,
): Control => ({ type: 'number', name, label, default: value, min, max });

/** A divider mounted in the target. */
export function mountDivider(
  target: HTMLElement,
  init: Partial<WarDivider> = {},
): WarDivider {
  const element = target.ownerDocument.createElement(
    'war-divider',
  ) as WarDivider;
  Object.assign(element, { label: 'Section' }, init);
  target.append(element);
  return element;
}

/** A live output region, announced politely. */
export function panel(target: HTMLElement, label: string): HTMLOutputElement {
  const result = target.ownerDocument.createElement('output');
  result.setAttribute('aria-label', label);
  result.style.display = 'block';
  result.style.whiteSpace = 'pre-wrap';
  target.append(result);
  return result;
}

export function button(
  target: HTMLElement,
  label: string,
  onClick: () => void,
): HTMLButtonElement {
  const control = target.ownerDocument.createElement('button');
  control.type = 'button';
  control.textContent = label;
  control.onclick = onClick;
  target.append(control);
  return control;
}

/** One reliability example: a live demo with controls, a source snippet and an accessibility note. */
export function reliabilityExample(
  featureId: string,
  title: string,
  expectedBehavior: string,
  api: string,
  accessibility: string,
  controls: Control[],
  render: Example['render'],
  html: string,
): Example {
  const base = dividerExample(
    {
      featureId,
      title,
      description: expectedBehavior,
      expectedBehavior,
      controls,
      api: [
        { kind: 'property', name: api, description: expectedBehavior },
        {
          kind: 'accessibility',
          name: 'Accessibility',
          description: accessibility,
        },
      ],
      render,
    },
    (frame) =>
      frame === 'html'
        ? html
        : dividerSource(frame, '', [['label', 'Section']]),
  );
  return base;
}
