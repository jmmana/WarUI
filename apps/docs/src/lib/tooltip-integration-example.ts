import { demo, tooltipExample, tooltipSource } from './tooltip-example.js';
import type { Attribute } from './element-example.js';
import type { Example } from './examples.js';

export function integrationExample(
  example: Omit<Example, 'element' | 'status' | 'sources'>,
  content: string,
  attributes: readonly Attribute[] = [],
  setup = '',
  wrap = '',
) {
  return tooltipExample(example, (frame) => {
    const markup = tooltipSource(frame, content, attributes);
    const sample = wrap ? wrap.replace('{tooltip}', markup) : markup;
    if (!setup) return sample;
    const script = `const tip = document.querySelector('war-tooltip');\n${setup}`;
    return frame === 'html'
      ? `${sample}\n<script type="module">\n${script}\n</script>`
      : `${sample}\n\n${script}`;
  });
}

export function integrationDemo(parent: HTMLElement) {
  const view = demo(parent);
  return {
    ...view,
    button(label: string, action?: () => void) {
      const control = view.button(label, action);
      view.stage.append(control);
      return control;
    },
  };
}
