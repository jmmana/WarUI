import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
  type BackToTopDemoButton,
} from './back-to-top-example.js';
import type { Control } from './examples.js';
import type { Attribute } from './element-example.js';

type ControlValue = string | number | boolean;
type LocaleButton = BackToTopDemoButton & Record<string, unknown>;

export interface BackToTopLocaleExampleConfig {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  controls: readonly Control[];
  attributes?: readonly Attribute[];
  setup(
    button: LocaleButton,
    values: Readonly<Record<string, ControlValue>>,
  ): string;
}

export function backToTopLocaleExample(config: BackToTopLocaleExampleConfig) {
  return backToTopExample(
    {
      featureId: config.featureId,
      title: config.title,
      description: config.description,
      expectedBehavior: config.expectedBehavior,
      controls: config.controls,
      render(target, values) {
        const { root, button, status } = backToTopDemo(target.ownerDocument, [
          ['threshold', '40'],
          ['show-label', true],
          ...(config.attributes ?? []),
        ]);
        status.textContent = config.setup(button as LocaleButton, values);
        target.append(root);
      },
    },
    (frame) => backToTopSource(frame, '', config.attributes ?? []),
  );
}

export function setLocaleValue(
  button: LocaleButton,
  name: string,
  value: unknown,
): void {
  Reflect.set(button, name, value);
}

export function callLocaleMethod(
  button: LocaleButton,
  name: string,
  ...args: unknown[]
): unknown {
  const method = button[name];
  return typeof method === 'function' ? method.apply(button, args) : undefined;
}

export { choice };
