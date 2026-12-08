import { DiagramModel, type DiagramModelSnapshot } from './model.js';
import { assertDiagramViewport, type DiagramViewportState } from './viewport.js';

export const DIAGRAM_SERIALIZATION_VERSION = 1;

export interface DiagramDocumentV1 {
  version: 1;
  model: DiagramModelSnapshot;
  viewport?: DiagramViewportState;
}

export type DiagramDocument = DiagramDocumentV1;

export class DiagramSerializationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DiagramSerializationError';
  }
}

export function serializeDiagram(
  model: DiagramModel | DiagramModelSnapshot,
  viewport?: DiagramViewportState,
): string {
  try {
    const suppliedSnapshot = model instanceof DiagramModel ? model.getSnapshot() : model;
    const snapshot = new DiagramModel(suppliedSnapshot).getSnapshot();
    if (viewport) assertDiagramViewport(viewport);
    const json = JSON.stringify({
      version: DIAGRAM_SERIALIZATION_VERSION,
      model: snapshot,
      ...(viewport ? { viewport } : {}),
    } satisfies DiagramDocumentV1);
    if (json === undefined) throw new Error('No JSON output.');
    return json;
  } catch {
    throw new DiagramSerializationError('Diagram contains values that cannot be serialized.');
  }
}

export function deserializeDiagram(value: string): DiagramDocumentV1 {
  let parsed: unknown;
  try {
    parsed = JSON.parse(value);
  } catch {
    throw new DiagramSerializationError('Diagram JSON is malformed.');
  }
  if (typeof parsed !== 'object' || parsed === null)
    throw new DiagramSerializationError('Diagram document must be an object.');
  const document = parsed as Partial<DiagramDocumentV1> & { version?: unknown };
  if (document.version !== DIAGRAM_SERIALIZATION_VERSION)
    throw new DiagramSerializationError(`Unsupported diagram version ${String(document.version)}.`);
  if (
    typeof document.model !== 'object' ||
    document.model === null ||
    !Array.isArray(document.model.nodes) ||
    !Array.isArray(document.model.connectors)
  ) {
    throw new DiagramSerializationError('Diagram model must include node and connector arrays.');
  }
  try {
    const model = new DiagramModel(document.model);
    if (document.viewport !== undefined) {
      if (typeof document.viewport !== 'object' || document.viewport === null)
        throw new DiagramSerializationError('Diagram viewport must be an object.');
      assertDiagramViewport(document.viewport);
    }
    return {
      version: DIAGRAM_SERIALIZATION_VERSION,
      model: model.getSnapshot(),
      ...(document.viewport ? { viewport: document.viewport } : {}),
    };
  } catch (error) {
    if (error instanceof DiagramSerializationError) throw error;
    throw new DiagramSerializationError(
      error instanceof Error ? error.message : 'Diagram document is invalid.',
    );
  }
}
