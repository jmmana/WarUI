import type { WarTooltip } from '@warlockcode/warui';
import {
  check,
  choice,
  defineElementExample,
  type Attribute,
} from './element-example.js';
import type { Control, Framework } from './examples.js';

const { source, example } = defineElementExample({
  tag: 'war-tooltip',
  names: {
    html: 'war-tooltip',
    react: 'WarTooltip',
    angular: 'war-tooltip-angular',
    vue: 'WarTooltip',
    blazor: 'WarTooltip',
  },
});

export { check, choice };
export const tooltipExample = example;

export function tooltipSource(
  frame: Framework,
  label: string,
  properties: readonly Attribute[] = [],
): string {
  const camel = (name: string): string =>
    name.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase());
  const attrs =
    frame === 'angular'
      ? properties.map(([name, value]): Attribute => [camel(name), value])
      : properties;
  let sample = source(frame, label, attrs);
  const jsonParameters = [
    'target',
    'boundary',
    'container',
    'avoid',
    'gap',
    'offset',
    'max-width',
  ];
  const numericParameters = [
    'open-delay',
    'close-delay',
    'long-press-delay',
    'warmup',
    'padding',
    'gap',
    'offset',
    'arrow-size',
    'arrow-offset',
    'cursor-smoothing',
    'duration',
  ];
  for (const [name, value] of properties) {
    if (typeof value !== 'string' || frame === 'html') continue;
    const prop = camel(name);
    const numeric =
      numericParameters.includes(name) && /^-?\d+(?:\.\d+)?$/.test(value);
    if (frame === 'blazor' && jsonParameters.includes(name)) {
      const parameter = prop[0]?.toUpperCase() + prop.slice(1);
      sample = sample.replace(
        `${parameter}="${value}"`,
        `${parameter}='@System.Text.Json.JsonSerializer.SerializeToElement(${numeric ? value : JSON.stringify(value)})'`,
      );
    } else if (numeric && frame === 'react')
      sample = sample.replace(`${prop}="${value}"`, `${prop}={${value}}`);
    else if (numeric && frame === 'angular')
      sample = sample.replace(`${prop}="${value}"`, `[${prop}]="${value}"`);
    else if (numeric && frame === 'vue')
      sample = sample.replace(`${name}="${value}"`, `:${name}="${value}"`);
  }
  return sample;
}

export function numeric(
  name: string,
  label: string,
  defaultValue: number,
  min: number,
  max: number,
): Control {
  return { name, label, type: 'number', default: defaultValue, min, max };
}

export function demo(parent: HTMLElement) {
  const doc = parent.ownerDocument;
  const stage = doc.createElement('div');
  stage.style.cssText =
    'display:flex; flex-wrap:wrap; align-items:center; gap:1rem; padding:1.25rem; min-height:6rem';
  parent.append(stage);
  const button = (label: string, action?: () => void) => {
    const element = doc.createElement('button');
    element.type = 'button';
    element.textContent = label;
    if (action) element.addEventListener('click', action);
    return element;
  };
  const tip = (
    child: HTMLElement | null,
    options: Partial<WarTooltip>,
    mount = stage,
  ) => {
    const tooltip = doc.createElement('war-tooltip');
    Object.assign(tooltip, options);
    if (child) tooltip.append(child);
    mount.append(tooltip);
    return tooltip;
  };
  const output = (initial: string) => {
    const element = doc.createElement('output');
    element.textContent = initial;
    element.style.display = 'block';
    parent.append(element);
    return element;
  };
  return { doc, stage, button, tip, output };
}

export function sendTouch(
  target: HTMLElement,
  type: string,
  options: PointerEventInit = {},
): void {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      composed: true,
      cancelable: true,
      pointerType: 'touch',
      pointerId: 1,
      isPrimary: true,
      ...options,
    }),
  );
}
