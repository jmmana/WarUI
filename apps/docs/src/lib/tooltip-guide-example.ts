import type { WarTooltipGuide } from '@warlockcode/warui';
import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';
import type { Control, Framework } from './examples.js';

const { example, source } = defineElementExample({
  tag: 'war-tooltip-guide',
  names: {
    html: 'war-tooltip-guide',
    react: 'WarTooltipGuide',
    angular: 'war-tooltip-guide-angular',
    vue: 'WarTooltipGuide',
    blazor: 'WarTooltipGuide',
  },
});

export { check, choice };
export const guideExample = example;

export function guideSource(
  frame: Framework,
  body: string,
  props: readonly Attribute[],
  data = '',
): string {
  const markup = source(frame, body, props);
  if (!data) return markup;
  const setup = `const guide = document.querySelector('war-tooltip-guide');\n${data}`;
  return frame === 'html'
    ? `${markup}\n<script type="module">\n${setup}\n</script>`
    : `${markup}\n\n${setup}`;
}

export function number(
  name: string,
  label: string,
  initial: number,
  min: number,
  max: number,
): Control {
  return { name, label, type: 'number', default: initial, min, max };
}

let instance = 0;
export function demo(parent: HTMLElement) {
  const doc = parent.ownerDocument;
  const stage = doc.createElement('div');
  stage.style.cssText =
    'display:flex;flex-wrap:wrap;align-items:center;gap:.75rem;min-height:5rem;padding:1.5rem';
  parent.append(stage);
  const key = `docs-guide-${++instance}`;
  const button = (label: string, action?: () => void): HTMLButtonElement => {
    const element = doc.createElement('button');
    element.type = 'button';
    element.textContent = label;
    if (action) element.addEventListener('click', action);
    stage.append(element);
    return element;
  };
  const guide = (
    target: HTMLElement | string,
    options: Partial<WarTooltipGuide>,
  ) => {
    const element = doc.createElement('war-tooltip-guide');
    Object.assign(element, { target }, options);
    stage.append(element);
    return element;
  };
  const output = (text: string) => {
    const element = doc.createElement('output');
    element.textContent = text;
    parent.append(element);
    return element;
  };
  return { doc, stage, key, button, guide, output };
}
