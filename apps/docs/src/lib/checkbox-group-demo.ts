import type { Example, Framework } from './examples.js';
import { defineElementExample } from './element-example.js';
import type { WarCheckboxGroup } from '@warlockcode/warui';

const { example, source } = defineElementExample({
  tag: 'war-checkbox-group',
  names: {
    html: 'war-checkbox-group',
    react: 'WarCheckboxGroup',
    angular: 'war-checkbox-group-angular',
    vue: 'WarCheckboxGroup',
    blazor: 'WarCheckboxGroup',
  },
});

export interface CheckboxGroupDemoContext {
  group: WarCheckboxGroup;
  target: HTMLElement;
  /** Appends a button that runs an action and refreshes the status line. */
  button(label: string, run: () => void | Promise<void>): void;
  /** Replaces the status line under the demo. */
  say(text: string): void;
}

export interface CheckboxGroupDemo {
  title: string;
  description: string;
  api: string;
  /** Framework code shown instead of the default element markup. */
  sources?: Partial<Record<Framework, string>>;
  setup(context: CheckboxGroupDemoContext): void | Promise<void>;
}

async function mountDemo(
  demo: CheckboxGroupDemo,
  target: HTMLElement,
): Promise<void> {
  await import('@warlockcode/warui');
  const doc = target.ownerDocument;
  const group = doc.createElement('war-checkbox-group') as WarCheckboxGroup;
  group.label = 'Notification preferences';
  group.options = [
    { value: 'email', label: 'Email updates', count: 12500 },
    { value: 'security', label: 'Security alerts', count: 2 },
    { value: 'research', label: 'Research digest', count: 1 },
  ];
  group.defaultValue = ['email'];
  const output = doc.createElement('output');
  output.style.display = 'block';
  const say = (text: string): void => {
    output.textContent = text;
  };
  const report = (): void =>
    say(`Selected: ${JSON.stringify(group.selectedValues)}`);
  group.addEventListener('war-checkbox-group-change', report);
  target.append(group, output);
  report();
  await demo.setup({
    group,
    target,
    say,
    button(label, run) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.addEventListener('click', () => void run());
      target.append(button);
    },
  });
}

/** Builds the twelve live examples of one CheckboxGroup capability area. */
export function checkboxGroupArea(
  area: string,
  demos: readonly CheckboxGroupDemo[],
): (featureId: string) => Example {
  return (featureId) => {
    const demo = demos.find(
      (_, index) =>
        featureId === `CHECK-${area}-F${String(index + 1).padStart(2, '0')}`,
    );
    if (!demo) throw new Error(`Unknown checkbox group feature: ${featureId}`);
    return example(
      {
        featureId,
        title: demo.title,
        description: demo.description,
        expectedBehavior: demo.description,
        controls: [],
        api: [
          { kind: 'property', name: demo.api, description: demo.description },
        ],
        render: (target) => mountDemo(demo, target),
      },
      (frame) =>
        demo.sources?.[frame] ??
        source(frame, '', [['aria-label', 'Notification preferences']]),
    );
  };
}
