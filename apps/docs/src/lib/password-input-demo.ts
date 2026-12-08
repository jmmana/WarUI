import type {
  WarPasswordInput,
  WarPasswordInputDiagnostics,
} from '@warlockcode/warui';
import type { Control, Example, Framework } from './examples.js';
import { passwordExample } from './password-example.js';

export type DemoValues = Readonly<Record<string, string | boolean | number>>;

export interface PasswordDemoContext {
  field: WarPasswordInput;
  target: HTMLElement;
  values: DemoValues;
  /** Appends a line to the demo log. Never pass the password to it. */
  log(message: string): void;
  /** Adds a button below the field. */
  button(label: string, run: () => void): HTMLButtonElement;
  /** Appends a second real password field. */
  another(properties?: Partial<WarPasswordInput>): WarPasswordInput;
}

export interface PasswordDemo {
  controls?: readonly Control[];
  attributes?: readonly (readonly [string, string | true])[];
  properties?: Partial<WarPasswordInput>;
  /** Invented sample text, set only as a property. */
  sample?: string;
  setup?(context: PasswordDemoContext): void | Promise<void>;
  sources?: Partial<Record<Framework, string>>;
}

export function describe(state: WarPasswordInputDiagnostics): string {
  return `filled ${state.filled}, valid ${state.valid}, score ${state.score}`;
}

/** Live example around the real `war-password-input`. */
export function passwordDemo(
  featureId: string,
  title: string,
  description: string,
  demo: PasswordDemo,
): Example {
  const attributes = demo.attributes ?? [];
  const base = passwordExample(
    featureId,
    title,
    description,
    demo.controls ?? [],
    attributes,
    () => attributes,
  );
  return {
    ...base,
    sources: { ...base.sources, ...demo.sources },
    async render(target: HTMLElement, values: DemoValues) {
      await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      target.replaceChildren();
      const create = (properties: Partial<WarPasswordInput> = {}) => {
        const field = doc.createElement(
          'war-password-input',
        ) as WarPasswordInput;
        Object.assign(field, properties);
        return field;
      };
      const field = create(demo.properties);
      for (const [name, value] of attributes)
        field.setAttribute(name, value === true ? '' : value);
      if (demo.sample !== undefined) field.value = demo.sample;
      const actions = doc.createElement('div');
      const output = doc.createElement('output');
      output.style.display = 'block';
      target.append(field, actions, output);
      await demo.setup?.({
        field,
        target,
        values,
        log(message) {
          output.textContent = `${output.textContent}${message}\n`.slice(-600);
        },
        button(label, run) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = label;
          button.addEventListener('click', run);
          actions.append(button);
          return button;
        },
        another(properties) {
          const next = create(properties);
          target.insertBefore(next, actions);
          return next;
        },
      });
      await field.updateComplete;
    },
  };
}
