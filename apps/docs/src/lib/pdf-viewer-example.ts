import type { WarPdfViewer } from '@warlockcode/warui';
import type { WarPdfViewerEngine } from '@warlockcode/warui/components/pdf-viewer/war-pdf-viewer';
import type { Example } from './examples.js';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const sample = (name: string): string => `${base}/samples/pdf/${name}`;

/** Small files made for these examples. */
export const PDF_SAMPLE = {
  guide: sample('guide.pdf'),
  locked: sample('locked.pdf'),
} as const;

/** pdf.js and its adapter, downloaded when the first document opens. */
const engine: WarPdfViewerEngine = {
  async open(source, context) {
    const [pdfjs, worker, { createPdfjsEngine }] = await Promise.all([
      import('pdfjs-dist'),
      import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
      import('./pdfjs-engine.js'),
    ]);
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    return createPdfjsEngine(pdfjs).open(source, context);
  },
};

const setup = `import * as pdfjs from 'pdfjs-dist';
import workerSrc from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { createPdfjsEngine } from './pdfjs-engine'; // copy it from these docs

pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
const engine = createPdfjsEngine(pdfjs);`;

/** The same markup for every framework, with its own tag and bindings. */
export function pdfViewerSources(
  attributes = '',
  script = `viewer.src = 'guide.pdf';`,
): Example['sources'] {
  return {
    html: `<war-pdf-viewer${attributes}></war-pdf-viewer>\n<script type="module">\n${setup}\nconst viewer = document.querySelector('war-pdf-viewer');\nviewer.engine = engine;\n${script}\n</script>`,
    react: `${setup}\n\n<WarPdfViewer engine={engine} src="guide.pdf"${attributes} />`,
    angular: `${setup}\n\n<war-pdf-viewer-angular [engine]="engine" src="guide.pdf"${attributes}></war-pdf-viewer-angular>`,
    vue: `${setup}\n\n<WarPdfViewer :engine="engine" src="guide.pdf"${attributes} />`,
    blazor: `// Set the engine once from JavaScript: element.engine = createPdfjsEngine(pdfjs)\n<WarPdfViewer Src="guide.pdf"${attributes} />`,
  };
}

/** Puts a viewer with a line for its last event in `target`. */
export async function renderPdfViewer(
  target: HTMLElement,
  properties: Partial<WarPdfViewer>,
  events: readonly string[] = [],
): Promise<WarPdfViewer> {
  await import('@warlockcode/warui/components/pdf-viewer/war-pdf-viewer');
  const document = target.ownerDocument;
  const viewer = document.createElement('war-pdf-viewer');
  const output = document.createElement('p');
  output.setAttribute('aria-live', 'polite');
  Object.assign(viewer, { engine, src: PDF_SAMPLE.guide, ...properties });
  for (const name of events)
    viewer.addEventListener(name, (event) => {
      const detail = (event as CustomEvent).detail as unknown;
      output.textContent = `${name} ${JSON.stringify(detail)}`;
    });
  target.replaceChildren(viewer, output);
  await viewer.updateComplete;
  return viewer;
}
