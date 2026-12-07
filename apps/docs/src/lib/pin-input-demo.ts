import {
  check,
  choice,
  pinInput,
  pinInputExample,
  pinInputSource,
  type Attribute,
} from './pin-input-example.js';
import type { Control } from './examples.js';

export { check, choice };

export type PinDemoValues = Record<string, unknown>;

export interface PinDemoTools {
  /** Writes a line to the live readout under the component. */
  say(text: string): void;
  /** Adds a button that runs an action against the component. */
  button(label: string, action: () => void | Promise<void>): void;
  values: PinDemoValues;
  target: HTMLElement;
}

export interface PinDemo {
  featureId: string;
  title: string;
  expectedBehavior: string;
  controls?: Control[];
  attributes(values: PinDemoValues): readonly Attribute[];
  setup?(
    element: HTMLElement & Record<string, any>,
    tools: PinDemoTools,
  ): void | Promise<void>;
}

/** One live WarPinInput with optional action buttons and a readout. */
export function pinInputDemo(demo: PinDemo) {
  const initial = Object.fromEntries(
    (demo.controls ?? []).map((control) => [control.name, control.default]),
  );
  return pinInputExample(
    {
      featureId: demo.featureId,
      title: demo.title,
      description: demo.expectedBehavior,
      expectedBehavior: demo.expectedBehavior,
      controls: demo.controls ?? [],
      async render(target, values) {
        const doc = target.ownerDocument;
        const element = pinInput(doc, '', demo.attributes(values));
        const actions = doc.createElement('div');
        const readout = doc.createElement('pre');
        readout.setAttribute('aria-live', 'polite');
        target.append(element, actions, readout);
        await demo.setup?.(element as HTMLElement & Record<string, any>, {
          values,
          target,
          say: (text) => {
            readout.textContent = text;
          },
          button: (label, action) => {
            const button = doc.createElement('button');
            button.type = 'button';
            button.textContent = label;
            button.addEventListener('click', () => void action());
            actions.append(button);
          },
        });
      },
    },
    (frame) => pinInputSource(frame, '', demo.attributes(initial)),
  );
}
