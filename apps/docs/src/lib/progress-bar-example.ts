import type { WarProgressBar } from '@warlockcode/warui';
import type { Control, Example } from './examples.js';
import {
  defineElementExample,
  type Attribute,
} from './element-example.js';

const { source, example, create } = defineElementExample({
  tag: 'war-progress-bar',
  names: {
    html: 'war-progress-bar',
    react: 'WarProgressBar',
    angular: 'war-progress-bar-angular',
    vue: 'WarProgressBar',
    blazor: 'WarProgressBar',
  },
});

type Values = Readonly<Record<string, string | boolean | number>>;

export interface ProgressBarDemo {
  attributes(values: Values): readonly Attribute[];
  props?(values: Values): Readonly<Record<string, unknown>>;
  wire?(
    element: WarProgressBar,
    output: HTMLOutputElement,
    values: Values,
  ): void;
}

export function progressBarExample(
  featureId: string,
  title: string,
  expectedBehavior: string,
  controls: readonly Control[],
  defaults: readonly Attribute[],
  demo: ProgressBarDemo,
): Example {
  return example(
    {
      featureId,
      title,
      description: expectedBehavior,
      expectedBehavior,
      controls,
      render(target, values) {
        const element = create(
          target.ownerDocument,
          '',
          demo.attributes(values),
        ) as WarProgressBar;
        Object.assign(element, demo.props?.(values) ?? {});
        const output = target.ownerDocument.createElement('output');
        output.setAttribute('aria-live', 'polite');
        element.addEventListener('war-announce', (event) => {
          output.textContent = (
            event as CustomEvent<{ message: string }>
          ).detail.message;
        });
        element.addEventListener('war-complete', () => {
          output.textContent = 'Progress complete.';
        });
        element.addEventListener('war-out-of-range', (event) => {
          const detail = (event as CustomEvent<{ clampedValue: number }>).detail;
          output.textContent = `Value clamped to ${detail.clampedValue}.`;
        });
        target.append(element, output);
        demo.wire?.(element, output, values);
      },
    },
    (frame) => source(frame, '', defaults),
  );
}
