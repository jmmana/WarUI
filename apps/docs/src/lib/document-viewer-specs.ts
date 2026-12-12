import {
  documentViewerDemo,
  type DocumentViewerScenario,
} from './document-viewer-kit.js';
import type { Example } from './examples.js';
import { documentViewerSpecsA01 } from './document-viewer-specs-a01.js';
import { documentViewerSpecsA02 } from './document-viewer-specs-a02.js';
import { documentViewerSpecsA03 } from './document-viewer-specs-a03.js';

export type DocumentViewerSpec = readonly [
  title: string,
  description: string,
  scenario?: DocumentViewerScenario,
];

const specs: Record<string, DocumentViewerSpec> = {
  ...documentViewerSpecsA01,
  ...documentViewerSpecsA02,
  ...documentViewerSpecsA03,
};

/** The live example of one DOCU feature ID. */
export function documentViewerExample(id: string): Example {
  const spec = specs[id];
  if (!spec) throw new Error(`No DocumentViewer spec for ${id}`);
  return documentViewerDemo(id, spec[0], spec[1], spec[2]);
}
