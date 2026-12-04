import type { Control, Example } from './examples.js';
import {
  frameworkExample,
  native,
  panel,
} from './collapse-framework-example.js';

export { native, panel };

export const slider = (
  name: string,
  label: string,
  value: number,
  min: number,
  max: number,
): Control => ({ type: 'number', name, label, default: value, min, max });

export function reliabilityExample(
  featureId: string,
  title: string,
  expectedBehavior: string,
  controls: Control[],
  render: Example['render'],
  html: string,
): Example {
  return frameworkExample(
    {
      featureId,
      title,
      description: expectedBehavior,
      expectedBehavior,
      controls,
      render,
    },
    { html },
  );
}
