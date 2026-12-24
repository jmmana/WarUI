import type { Control, Example } from './examples.js';
import { defineElementExample } from './element-example.js';
import type { WarCollapse } from '@warlockcode/warui';

const { source, example } = defineElementExample({
  tag: 'war-collapse',
  names: {
    html: 'war-collapse',
    react: 'WarCollapse',
    angular: 'war-collapse-angular',
    vue: 'WarCollapse',
    blazor: 'WarCollapse',
  },
});

export function collapseExample(
  featureId: string,
  title: string,
  expectedBehavior: string,
  control: Control,
  attributes: Readonly<Record<string, string>> = {},
  configure?: (
    panel: WarCollapse,
    value: string | boolean | number,
    target: HTMLElement,
  ) => void,
  markup = '<p>Additional information inside the panel.</p>',
): Example {
  const fallback = [
    ['label', 'Details'] as const,
    ...Object.entries(attributes),
  ];
  if (!configure) fallback.push([control.name, String(control.default)]);
  return example(
    {
      featureId,
      title,
      description: expectedBehavior,
      expectedBehavior,
      controls: [control],
      render(target, values) {
        const panel = target.ownerDocument.createElement('war-collapse');
        for (const [name, value] of fallback) panel.setAttribute(name, value);
        const template = target.ownerDocument.createElement('template');
        template.innerHTML = markup;
        panel.append(template.content);
        const value = values[control.name] ?? control.default;
        if (!configure) panel.setAttribute(control.name, String(value));
        target.append(panel);
        configure?.(panel, value, target);
      },
    },
    (frame) => source(frame, markup, fallback),
  );
}

/** Examples that compose several controls or apply CSS around the element. */
export function collapseStyleExample(
  demo: Pick<Example, 'featureId' | 'title' | 'expectedBehavior' | 'controls'>,
  markup = '<p>Project total 1234567890</p>',
  attributes: readonly (readonly [string, string])[] = [],
  styleText?: (
    values: Readonly<Record<string, string | number | boolean>>,
  ) => string,
  content?: (
    values: Readonly<Record<string, string | number | boolean>>,
  ) => string,
): Example {
  const defaults = Object.fromEntries(
    demo.controls.map((control) => [control.name, control.default]),
  );
  const props = (values: typeof defaults) => [
    ['label', 'Project details'] as const,
    ['open', true] as const,
    ...attributes,
    ...Object.entries(values).flatMap(([name, value]) =>
      name.startsWith('demo-') || !value
        ? []
        : [[name, typeof value === 'boolean' ? true : String(value)] as const],
    ),
  ];
  const getSource = (frame: Framework, values: typeof defaults) => {
      const panelSource = source(
        frame,
        content?.(values) ?? markup,
        props(values),
      );
      return styleText
        ? `<style>${styleText(values)}</style>\n<div ${frame === 'react' ? 'className' : 'class'}="${demo.featureId.toLowerCase()}">\n  ${panelSource}\n</div>`
        : panelSource;
    };
  return example(
    {
      ...demo,
      description: demo.expectedBehavior,
      render(target, values) {
        const panel = target.ownerDocument.createElement('war-collapse');
        for (const [name, value] of props(values)) {
          panel.setAttribute(name, value === true ? '' : value);
        }
        const template = target.ownerDocument.createElement('template');
        template.innerHTML = content?.(values) ?? markup;
        panel.append(template.content);
        const wrapper = target.ownerDocument.createElement('div');
        wrapper.className = demo.featureId.toLowerCase();
        if (styleText) {
          const style = target.ownerDocument.createElement('style');
          style.textContent = styleText(values);
          wrapper.append(style);
        }
        wrapper.append(panel);
        target.append(wrapper);
      },
    },
    (frame) => getSource(frame, defaults),
    getSource,
  );
}
