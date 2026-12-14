import { defineElementExample, type Attribute } from './element-example.js';
import type { Example } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-rich-text-editor',
  names: {
    html: 'war-rich-text-editor',
    react: 'WarRichTextEditor',
    angular: 'war-rich-text-editor-angular',
    vue: 'WarRichTextEditor',
    blazor: 'WarRichTextEditor',
  },
});

/** The live element, typed loosely: demos set any public property. */
export type RichTextElement = HTMLElement &
  Record<string, unknown> & {
    getValue(): unknown;
    toJSON(): string;
    toHTML(): string;
    toMarkdown(): string;
    undo(): boolean;
    redo(): boolean;
    canUndo(): boolean;
    canRedo(): boolean;
    execute(command: string, ...args: unknown[]): boolean;
    runCommand(command: string, ...args: unknown[]): boolean;
    getSelection(): unknown;
    getStoredMarks(): unknown;
    getMarkState(): unknown;
    markStateDebounce: number;
    markStateAttributes: boolean;
    keepStoredMarks: boolean;
    paste(payload: { html?: string; text?: string }): boolean;
    hash: string;
    text: string;
    core: { history: { depth: number } };
  };

export interface RichTextScenario {
  attributes?: readonly Attribute[];
  props?: Record<string, unknown>;
  actions?: Record<string, (element: RichTextElement) => void>;
  events?: readonly string[];
  state?: (element: RichTextElement) => string;
  /** Extra default toolbar actions are skipped when true. */
  bare?: boolean;
}

export const richTextSample = {
  type: 'doc',
  content: [
    {
      type: 'heading',
      attrs: { level: 2 },
      content: [{ type: 'text', text: 'Release notes' }],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'WarRichTextEditor keeps a ' },
        { type: 'text', text: 'typed document', marks: [{ type: 'bold' }] },
        { type: 'text', text: ' and replays every change as a transaction.' },
      ],
    },
    {
      type: 'paragraph',
      content: [
        { type: 'text', text: 'Select text and use the buttons below.' },
      ],
    },
  ],
};

const EVENTS = [
  'war-change',
  'war-selectionchange',
  'war-transactionrejected',
  'war-normalize',
  'war-error',
  'war-editablechange',
];

/** One live war-rich-text-editor with buttons, state and an event log. */
export function richTextDemo(
  id: string,
  title: string,
  description: string,
  scenario: RichTextScenario = {},
): Example {
  const attributes: readonly Attribute[] = [
    ['label', title],
    ...(scenario.attributes ?? []),
  ];
  return example(
    {
      featureId: id,
      title,
      description,
      expectedBehavior: description,
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const element = create(doc, '', attributes) as RichTextElement;
        Object.assign(
          element,
          { defaultValue: richTextSample },
          scenario.props,
        );
        const state = doc.createElement('output');
        state.dataset['role'] = 'state';
        const log = doc.createElement('output');
        log.dataset['role'] = 'log';
        const refresh = () => {
          state.textContent = scenario.state
            ? scenario.state(element)
            : `hash ${element.hash} | history ${element.core.history.depth} | ${JSON.stringify(element.getSelection())}`;
        };
        for (const name of scenario.events ?? EVENTS)
          element.addEventListener(name, (event) => {
            const detail = JSON.stringify(
              (event as CustomEvent<unknown>).detail,
              (key, v: unknown) =>
                key === 'value' || key === 'transaction' || key === 'state'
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
        const defaults: Record<string, (el: RichTextElement) => void> =
          scenario.bare
            ? {}
            : {
                Bold: (el) => void el.execute('toggleMark', 'bold'),
                Italic: (el) => void el.execute('toggleMark', 'italic'),
                Heading: (el) =>
                  void el.execute('toggleBlockType', 'heading', { level: 2 }),
                Quote: (el) => void el.execute('wrapIn', 'blockquote'),
                Undo: (el) => void el.undo(),
                Redo: (el) => void el.redo(),
              };
        for (const [text, run] of Object.entries({
          ...defaults,
          ...(scenario.actions ?? {}),
        })) {
          const button = doc.createElement('button');
          button.type = 'button';
          button.textContent = text;
          button.addEventListener('mousedown', (e) => e.preventDefault());
          button.addEventListener('click', () => {
            run(element);
            setTimeout(refresh);
          });
          row.append(button);
        }
        target.append(element, row, state, log);
        refresh();
      },
    },
    (frame) => source(frame, '', attributes),
  );
}
