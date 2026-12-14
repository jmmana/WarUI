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

export interface DiagramValidationIssue {
  /** JSON path of the offending value, such as `model.connectors[2].target.nodeId`. */
  path: string;
  message: string;
}

export interface DiagramValidationOptions {
  /** Also reject unknown top-level keys. */
  strict?: boolean;
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

/**
 * Checks a diagram document without throwing and lists every problem with its
 * JSON path. A valid document returns an empty list.
 */
export function validateDiagramDocument(
  value: unknown,
  options: DiagramValidationOptions = {},
): DiagramValidationIssue[] {
  const issues: DiagramValidationIssue[] = [];
  const add = (path: string, message: string) => issues.push({ path, message });
  if (!isRecord(value)) {
    add('$', 'Diagram document must be an object.');
    return issues;
  }
  if (value.version !== DIAGRAM_SERIALIZATION_VERSION)
    add('version', `Unsupported diagram version ${String(value.version)}.`);
  if (options.strict)
    for (const key of Object.keys(value))
      if (!['version', 'model', 'viewport'].includes(key))
        add(key, `Unknown property "${key}".`);
  const model = value.model;
  if (!isRecord(model)) {
    add('model', 'Diagram model must be an object.');
    return issues;
  }
  if (!Array.isArray(model.nodes)) add('model.nodes', 'Nodes must be an array.');
  if (!Array.isArray(model.connectors))
    add('model.connectors', 'Connectors must be an array.');
  const ids = new Set<string>();
  if (Array.isArray(model.nodes))
    model.nodes.forEach((node: unknown, i) => {
      const at = `model.nodes[${i}]`;
      if (!isRecord(node)) return add(at, 'Node must be an object.');
      if (typeof node.id !== 'string' || !node.id.trim())
        add(`${at}.id`, 'Node id must be a non-empty string.');
      else if (ids.has(node.id)) add(`${at}.id`, `Duplicate node id "${node.id}".`);
      else ids.add(node.id);
      if (typeof node.type !== 'string' || !node.type.trim())
        add(`${at}.type`, 'Node needs a type.');
      for (const key of ['x', 'y', 'width', 'height'])
        if (typeof node[key] !== 'number' || !Number.isFinite(node[key]))
          add(`${at}.${key}`, `${key} must be a finite number.`);
    });
  if (Array.isArray(model.connectors)) {
    const cids = new Set<string>();
    model.connectors.forEach((c: unknown, i) => {
      const at = `model.connectors[${i}]`;
      if (!isRecord(c)) return add(at, 'Connector must be an object.');
      if (typeof c.id !== 'string' || !c.id.trim())
        add(`${at}.id`, 'Connector id must be a non-empty string.');
      else if (cids.has(c.id)) add(`${at}.id`, `Duplicate connector id "${c.id}".`);
      else cids.add(c.id);
      for (const end of ['source', 'target']) {
        const e = c[end];
        if (!isRecord(e) || typeof e.nodeId !== 'string')
          add(`${at}.${end}.nodeId`, 'Connector end needs a nodeId.');
        else if (Array.isArray(model.nodes) && !ids.has(e.nodeId))
          add(`${at}.${end}.nodeId`, `Node "${e.nodeId}" does not exist.`);
      }
    });
  }
  if (value.viewport !== undefined) {
    try {
      if (!isRecord(value.viewport)) throw new Error('Diagram viewport must be an object.');
      assertDiagramViewport(value.viewport as unknown as DiagramViewportState);
    } catch (error) {
      add('viewport', error instanceof Error ? error.message : 'Invalid viewport.');
    }
  }
  return issues;
}
