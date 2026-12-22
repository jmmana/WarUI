import { motionCss } from '@warlockcode/warui-themes';
import { check } from './element-example.js';
import type { Example, Framework } from './examples.js';

/** The switch every motion demo has to show the reduced behaviour. */
export const reduceControl = check('reduce', 'Preview reduced motion');

/** `true` forces reduced motion; `undefined` follows the system. */
export function forced(values: { reduce?: unknown }): true | undefined {
  return values.reduce === true ? true : undefined;
}

/** Creates an element with attributes and text. */
export function tag(
  doc: Document,
  name: string,
  attributes: Readonly<Record<string, string>> = {},
  text = '',
): HTMLElement {
  const element = doc.createElement(name);
  for (const [key, value] of Object.entries(attributes))
    element.setAttribute(key, value);
  if (text) element.textContent = text;
  return element;
}

/** A style element with the published motion utilities. */
export const motionStyle = (doc: Document): HTMLElement =>
  tag(doc, 'style', {}, motionCss);

/** Sources per framework: React has components, the others use the JS helpers. */
export function motionSources(
  react: string,
  plain: string,
): Readonly<Record<Framework, string>> {
  return {
    html: plain,
    react,
    angular: plain,
    vue: plain,
    blazor: `@* Call the helpers through JS interop. *@\n${plain}`,
  };
}

/** Adds the shared switch to a motion example. */
export function motionExample(example: Example): Example {
  return {
    ...example,
    status: 'stable',
    controls: [...example.controls, reduceControl],
  };
}
