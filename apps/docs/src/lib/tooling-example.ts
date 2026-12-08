import type { Example, Framework } from './examples.js';

/** A button of a tooling demo; its result goes to the log. */
export type ToolingAction = readonly [
  string,
  (element: HTMLElement) => unknown,
];

export interface ToolingDemo {
  featureId: string;
  title: string;
  description: string;
  /** Tag of the component under test. */
  tag: string;
  /** Markup of the stage. */
  markup: string;
  /** Code shown to the reader. */
  code: string;
  setup?: (element: HTMLElement) => void;
  actions: readonly ToolingAction[];
}

const frameworks: readonly Framework[] = [
  'html',
  'react',
  'angular',
  'vue',
  'blazor',
];

/** Live example of a helper function: the component, buttons and their output. */
export function toolingExample(demo: ToolingDemo): Example {
  return {
    featureId: demo.featureId,
    title: demo.title,
    description: demo.description,
    expectedBehavior: demo.description,
    element: demo.tag,
    status: 'stable',
    controls: [],
    sources: Object.fromEntries(
      frameworks.map((frame) => [frame, `${demo.markup}\n${demo.code}`]),
    ) as Example['sources'],
    async render(target) {
      await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const stage = doc.createElement('div');
      stage.innerHTML = demo.markup;
      const element = stage.querySelector<HTMLElement>(demo.tag)!;
      demo.setup?.(element);
      const log = doc.createElement('output');
      log.style.cssText =
        'display:block;white-space:pre-wrap;overflow-wrap:anywhere';
      for (const [label, run] of demo.actions) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.dataset.tooling = '';
        button.textContent = label;
        button.addEventListener('click', () => {
          void Promise.resolve(run(element)).then(
            (result) => {
              log.textContent = String(result);
            },
            (error: unknown) => {
              log.textContent = `Failed: ${String(error)}`;
            },
          );
        });
        stage.append(button);
      }
      stage.append(log);
      target.replaceChildren(stage);
    },
  };
}
