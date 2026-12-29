import type { Attribute } from './element-example.js';
import { defineElementExample } from './element-example.js';
import {
  createMatrixRows,
  screenReaderMatrix,
} from './screen-reader-matrix.js';
import { createNode } from './screen-reader-matrix-dom.js';
import {
  createGuidedRunner,
  type GuidedViewer,
} from './screen-reader-matrix-script.js';
import { createMatrixTable } from './screen-reader-matrix-table.js';

const { source, example, create } = defineElementExample({
  tag: 'war-document-viewer',
  names: {
    html: 'war-document-viewer',
    react: 'WarDocumentViewer',
    angular: 'war-document-viewer-angular',
    vue: 'WarDocumentViewer',
    blazor: 'WarDocumentViewer',
  },
});

const attributes: readonly Attribute[] = [['show-open-button', true]];
const sample = () =>
  new Blob(
    ['Sample document.\nSecond line of the page.\nThird line of the page.'],
    { type: 'text/plain' },
  );

const POLICY =
  'A result counts until the next minor release of the viewer or a new major version of the screen reader or browser, then it is run again. No release claims support for a pair marked fail or untested.';
const SUBMIT =
  'To add a result, run the script, then add one entry to results in apps/docs/src/data/screen-reader-matrix.json with the status, all versions, the date and notes, and open a pull request. The docs tests check the entry against the schema.';

function createMissingList(doc: Document): HTMLElement {
  const items = screenReaderMatrix.features
    .filter((feature) => feature.inViewer === 'no')
    .map((feature) =>
      createNode(
        doc,
        'li',
        {},
        `${feature.id} ${feature.title}: ${feature.note}`,
      ),
    );
  return createNode(
    doc,
    'details',
    {},
    createNode(doc, 'summary', {}, `Not in viewer (${items.length} features)`),
    createNode(doc, 'ul', {}, ...items),
  );
}

/** The matrix next to one live viewer that the guided scripts drive. */
export const screenReaderMatrixExample = example(
  {
    featureId: 'DOCU-A19-F28',
    title: 'Screen reader testing matrix',
    description:
      'Expected and verified behaviour of the viewer for each screen reader, browser and system, with scripts that run on a live viewer. Combinations nobody has run say untested.',
    expectedBehavior:
      'Filters and sortable headers update the table. A script name opens its steps, expected output, last verified date and version tested. Run guided script outlines the part of the viewer for each step and logs what the viewer exposes there, which is not what a screen reader says.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const viewer = create(doc, '', attributes) as GuidedViewer;
      const openSample = () => viewer.load(sample()).catch(() => undefined);
      const runner = createGuidedRunner(viewer, openSample);
      const table = createMatrixTable(
        doc,
        createMatrixRows(screenReaderMatrix),
        (procedure) => void runner.start(procedure),
      );
      const columns = createNode(
        doc,
        'div',
        { style: 'display:flex;flex-wrap:wrap;gap:1rem;align-items:start' },
        createNode(
          doc,
          'section',
          { style: 'flex:2 1 28rem;min-inline-size:0' },
          table,
          createMissingList(doc),
          createNode(doc, 'h4', {}, 'When rows are checked again'),
          createNode(doc, 'p', {}, POLICY),
          createNode(doc, 'h4', {}, 'How to submit a result'),
          createNode(doc, 'p', {}, SUBMIT),
        ),
        createNode(
          doc,
          'section',
          {
            style: 'flex:1 1 18rem;min-inline-size:0',
            'aria-label': 'Live viewer',
          },
          viewer,
          runner.element,
        ),
      );
      target.append(columns);
      void openSample();
    },
  },
  (frame) => source(frame, '', attributes),
);
