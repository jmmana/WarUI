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
