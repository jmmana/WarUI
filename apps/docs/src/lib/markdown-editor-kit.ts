import { defineElementExample, type Attribute } from './element-example.js';
import type { Control, Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-markdown-editor',
  names: {
    html: 'war-markdown-editor',
    react: 'WarMarkdownEditor',
    angular: 'war-markdown-editor-angular',
    vue: 'WarMarkdownEditor',
    blazor: 'WarMarkdownEditor',
  },
});

/** The live element, typed loosely: demos set any public property. */
export type MarkdownEditorElement = HTMLElement &
  Record<string, unknown> & {
    getValue(): string;
    getHtml(): string;
    getPreviewCSS(): string;
    setValue(value: string): void;
    getMode(): string;
    setMode(mode: string): boolean;
    getSelection(): { start: number; end: number; direction: string };
    setSelection(start: number, end?: number): void;
    replaceSelection(text: string): void;
    undo(): boolean;
    redo(): boolean;
    refreshPreview(): unknown;
    getViewState(): unknown;
    restoreViewState(state: unknown): boolean;
    getScrollState(): unknown;
    openShortcutHelp(): void;
    reset(): void;
    focus(): void;
  };

export interface MarkdownEditorScenario {
  attributes?: readonly Attribute[];
  value?: string;
  props?: Record<string, unknown>;
  actions?: Record<string, (element: MarkdownEditorElement) => void>;
  events?: readonly string[];
  state?: (element: MarkdownEditorElement) => string;
  form?: boolean;
  controls?: readonly Control[];
  /** Puts the chosen control values on the editor. */
  apply?: (
    element: MarkdownEditorElement,
    values: Readonly<Record<string, string | boolean | number>>,
  ) => void;
}

export const markdownSample = `# Release notes

Some **bold**, *italic* and \`code\` with a [link](https://example.com).

- First item
- [x] Done task
- [ ] Open task

> A quote

| Name | Count |
| :--- | ---: |
| One | 1 |

\`\`\`js
const answer = 42;
\`\`\`
`;

const EVENTS = [
  'war-change',
  'war-modechange',
  'war-selectionchange',
  'war-previewrender',
  'war-layoutchange',
  'war-historychange',
];

/** One live war-markdown-editor with controls, state and an event log. */
export function markdownEditorDemo(
  id: string,
  title: string,
  description: string,
  scenario: MarkdownEditorScenario = {},
): Example {
  const attributes: readonly Attribute[] = [
    ...new Map<string, Attribute>(
      (
        [
          ['label', 'Markdown editor'],
          ...(scenario.attributes ?? []),
        ] as Attribute[]
      ).map((a) => [a[0], a]),
    ).values(),
  ];
  return example(
    {
      featureId: id,
      title,
      description,
      expectedBehavior: description,
      controls: scenario.controls ?? [],
      render(target, values) {
        const doc = target.ownerDocument;
        const element = create(doc, '', attributes) as MarkdownEditorElement;
        element.defaultValue = scenario.value ?? markdownSample;
        Object.assign(element, scenario.props);
        scenario.apply?.(element, values);
        const state = doc.createElement('output');
        state.dataset['role'] = 'state';
        const log = doc.createElement('output');
        log.dataset['role'] = 'log';
        const refresh = () => {
          state.textContent = scenario.state
            ? scenario.state(element)
            : `mode: ${element.getMode()} | length: ${element.getValue().length}`;
        };
        for (const name of scenario.events ?? EVENTS)
          element.addEventListener(name, (event) => {
            const detail = JSON.stringify(
              (event as CustomEvent<unknown>).detail,
              (key, v: unknown) =>
                key === 'event' || key === 'previousValue' || key === 'value'
                  ? undefined
                  : v,
            );
            log.textContent = [
              `${name} ${detail ?? ''}`,
              ...log.textContent.split('\n').filter(Boolean),
            ]
              .slice(0, 4)
              .join('\n');
            setTimeout(refresh);
          });
        const row = doc.createElement('div');
        for (const [text, run] of Object.entries(scenario.actions ?? {})) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = text;
          button.addEventListener('click', () => {
            run(element);
            setTimeout(refresh);
          });
          row.append(button);
        }
        if (scenario.form) {
          const form = doc.createElement('form');
          const result = doc.createElement('output');
          result.dataset['role'] = 'form';
          const submit = doc.createElement('button');
          submit.textContent = 'Submit';
          const reset = doc.createElement('button');
          reset.type = 'reset';
          reset.textContent = 'Reset';
          element.setAttribute('name', 'body');
          form.addEventListener('submit', (event) => {
            event.preventDefault();
            result.textContent = JSON.stringify([
              ...new FormData(form).entries(),
            ]);
          });
          form.append(element, submit, reset, result);
          target.append(form);
        } else target.append(element);
        target.append(row, state, log);
        refresh();
      },
    },
    (frame) => source(frame, '', attributes),
  );
}
