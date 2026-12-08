import { describe, expect, it } from 'vitest';
import {
  deserializeDiagram,
  DIAGRAM_SERIALIZATION_VERSION,
  DiagramSerializationError,
  serializeDiagram,
} from './index.js';
import { createDiagramModel } from './model.js';

const model = createDiagramModel({
  nodes: [{ id: 'n1', type: 'task', x: -10, y: 20, width: 30, height: 40 }],
  connectors: [],
});

describe('versioned diagram serialization', () => {
  it('serializes and restores model and optional viewport', () => {
    const viewport = { x: 12, y: 30, zoom: 1.5, width: 800, height: 600 };
    const json = serializeDiagram(model, viewport);
    expect((JSON.parse(json) as { version?: unknown }).version).toBe(
      DIAGRAM_SERIALIZATION_VERSION,
    );
    expect(deserializeDiagram(json)).toEqual({ version: 1, model: model.getSnapshot(), viewport });
    expect(deserializeDiagram(serializeDiagram(model))).toEqual({ version: 1, model: model.getSnapshot() });
  });

  it('accepts a plain model snapshot', () => {
    expect(deserializeDiagram(serializeDiagram(model.getSnapshot())).model).toEqual(model.getSnapshot());
  });

  it('rejects malformed JSON, unsupported versions, and malformed document shapes', () => {
    for (const invalid of ['{', 'null', JSON.stringify({ version: 2, model: { nodes: [], connectors: [] } }), JSON.stringify({ version: 1, model: {} })]) {
      expect(() => deserializeDiagram(invalid)).toThrow(DiagramSerializationError);
    }
  });

  it('rejects invalid graph references and does not expose an invalid document', () => {
    const invalid = JSON.stringify({
      version: 1,
      model: { nodes: [], connectors: [{ id: 'edge', source: { nodeId: 'missing' }, target: { nodeId: 'missing' } }] },
    });
    expect(() => deserializeDiagram(invalid)).toThrow(DiagramSerializationError);
  });

  it('validates viewport state on serialization and restore', () => {
    expect(() => serializeDiagram(model, { x: 0, y: 0, zoom: 0, width: 10, height: 10 })).toThrow(DiagramSerializationError);
    const invalid = JSON.stringify({
      version: 1,
      model: { nodes: [], connectors: [] },
      viewport: { x: 0, y: 0, zoom: 0, width: 10, height: 10 },
    });
    expect(() => deserializeDiagram(invalid)).toThrow(DiagramSerializationError);
  });
});
