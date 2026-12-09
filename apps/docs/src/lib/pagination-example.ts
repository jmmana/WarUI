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

/** One live pagination per attribute set, each with a state readout. */
export function paginationDemo(
  featureId: string,
  title: string,
  description: string,
  expectedBehavior: string,
  sets: readonly (readonly Attribute[])[],
): Example {
  return example(
    {
      featureId,
      title,
      description,
      expectedBehavior,
      controls: [],
      render(target) {
        const doc = target.ownerDocument;
        for (const attributes of sets) {
          const element = create(doc, '', attributes) as HTMLElement & {
            page: number;
            pageCount: number;
            isEmpty: boolean;
            updateComplete: Promise<unknown>;
          };
          const status = doc.createElement('output');
          status.style.display = 'block';
          const show = async (note = '') => {
            await element.updateComplete;
            status.textContent = `page ${element.page} of ${element.pageCount}, isEmpty=${element.isEmpty}${note}`;
          };
          element.addEventListener('war-page-change', () => void show());
          element.addEventListener('war-page-corrected', (event) => {
            const detail = (event as CustomEvent).detail;
            void show(`, corrected ${detail.requested} to ${detail.applied}`);
          });
          target.append(element, status);
          void show();
        }
      },
    },
    (frame: Framework) =>
      sets.map((attributes) => source(frame, '', attributes)).join('\n'),
  );
}

export {
  source as paginationSource,
  example as paginationExample,
  create as paginationCreate,
};

type Pager = HTMLElement & Record<string, any>;

/** A live pager lab: free-form render with the source of the shown attributes. */
export function paginationLab(
  featureId: string,
  title: string,
  description: string,
  expectedBehavior: string,
  attributes: readonly Attribute[],
  render: (
    target: HTMLElement,
    make: (extra?: readonly Attribute[]) => Pager,
  ) => void,
): Example {
  return example(
    {
      featureId,
      title,
      description,
      expectedBehavior,
      controls: [],
      render(target) {
        render(
          target,
          (extra = []) =>
            create(target.ownerDocument, '', [
              ...attributes,
              ...extra,
            ]) as Pager,
        );
      },
    },
    (frame: Framework) => source(frame, '', attributes),
  );
}

/** Adds a labelled button that runs an action. */
export function labButton(
  target: HTMLElement,
  label: string,
  action: () => void,
): HTMLButtonElement {
  const button = target.ownerDocument.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', action);
  target.append(button);
  return button;
}

/** A block element that shows a text readout. */
export function labOutput(target: HTMLElement): HTMLOutputElement {
  const output = target.ownerDocument.createElement('output');
  output.className = 'war-lab-output';
  target.append(output);
  return output;
}

/** A labelled text input; calls `onInput` with the value. */
export function labInput(
  target: HTMLElement,
  label: string,
  value: string,
  onInput: (value: string) => void,
): HTMLInputElement {
  const doc = target.ownerDocument;
  const wrap = doc.createElement('label');
  wrap.textContent = `${label} `;
  const input = doc.createElement('input');
  input.value = value;
  input.addEventListener('input', () => onInput(input.value));
  wrap.append(input);
  target.append(wrap);
  return input;
}
