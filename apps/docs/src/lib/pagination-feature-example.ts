import { defineElementExample, type Attribute } from './element-example.js';
import type { Example, Framework } from './examples.js';

const { source, example, create } = defineElementExample({
  tag: 'war-pagination',
  names: {
    html: 'war-pagination',
    react: 'WarPagination',
    angular: 'war-pagination-angular',
    vue: 'WarPagination',
    blazor: 'WarPagination',
  },
});

export type PaginationElement = HTMLElement &
  Record<string, any> & { updateComplete: Promise<unknown> };

export interface PaginationStage {
  doc: Document;
  element: PaginationElement;
  target: HTMLElement;
  /** Appends a line to the event log. */
  log(text: string): void;
  button(label: string, action: () => unknown): HTMLButtonElement;
}

export interface PaginationFeature {
  id: string;
  title: string;
  description: string;
  expected: string;
  attributes: readonly Attribute[];
  /** Events whose detail is written to the log. */
  events?: readonly string[];
  /** Properties, listeners and host controls the markup cannot express. */
  setup?(stage: PaginationStage): void;
}

function describe(detail: unknown): string {
  return JSON.stringify(detail, (key, value: unknown) =>
    key === 'previous' || key === 'signal'
      ? undefined
      : value instanceof Error
        ? value.message
        : Array.isArray(value) && value.length > 5
          ? `${value.length} items`
          : value,
  );
}

/** One live pagination with its host controls and an event log. */
export function paginationFeature(feature: PaginationFeature): Example {
  return example(
    {
      featureId: feature.id,
      title: feature.title,
      description: feature.description,
      expectedBehavior: feature.expected,
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        const element = create(
          doc,
          '',
          feature.attributes,
        ) as PaginationElement;
        const output = doc.createElement('pre');
        output.setAttribute('aria-label', 'Event log');
        output.style.whiteSpace = 'pre-wrap';
        const lines: string[] = [];
        const log = (text: string) => {
          lines.push(text);
          output.textContent = lines.slice(-6).join('\n');
        };
        for (const name of feature.events ?? ['war-page-change'])
          element.addEventListener(name, (event) =>
            log(`${name} ${describe((event as CustomEvent).detail)}`),
          );
        const bar = doc.createElement('div');
        const button = (label: string, action: () => unknown) => {
          const control = doc.createElement('button');
          control.type = 'button';
          control.textContent = label;
          control.addEventListener('click', () => void action());
          bar.append(control, ' ');
          return control;
        };
        target.append(bar, element, output);
        feature.setup?.({ doc, element, target, log, button });
      },
    },
    (frame: Framework) => source(frame, '', feature.attributes),
  );
}
