import type { Example } from './examples.js';
import {
  createDiagramInteractionExample,
  type DiagramInteractionElement,
} from './diagram-events-example.js';
import type { DiagramFeatureExampleConfig } from './diagram-example.js';

/** Mirrors the options of the diagram's `transformOptions` property. */
export type DiagramTransformOptions = Record<string, unknown>;

export type DiagramTransformElement = DiagramInteractionElement & {
  transformOptions: DiagramTransformOptions;
  requestUpdate?(): void;
  addPort(nodeId: string, port: Record<string, unknown>): boolean;
  updatePort(nodeId: string, portId: string, patch: Record<string, unknown>): boolean;
  removePort(nodeId: string, portId: string): boolean;
};

type Values = Readonly<Record<string, string | number | boolean>>;

/** Diagram example that configures `transformOptions`, optionally preselecting nodes. */
export function createDiagramTransformExample(
  config: Omit<DiagramFeatureExampleConfig, 'setup'> & {
    events: readonly string[];
    actions?: readonly { label: string; run(element: DiagramTransformElement): void }[];
    select?: readonly string[];
    options(values: Values): DiagramTransformOptions;
    apply?(element: DiagramTransformElement, values: Values): void;
  },
): Example {
  return createDiagramInteractionExample({
    ...config,
    actions: config.actions as never,
    apply(element, values) {
      const el = element as DiagramTransformElement;
      el.selectionMode = 'multiple';
      el.transformOptions = config.options(values);
      if (config.select) el.select([...config.select]);
      config.apply?.(el, values);
    },
  });
}

type PortNodeSpec = { id: string; x: number; y: number; label: string; ports: Record<string, unknown>[]; extra?: Record<string, unknown> };

/** Two or three labelled nodes with the given ports, replacing the default model of the example. */
export function portModel(element: DiagramTransformElement, specs: readonly PortNodeSpec[]): void {
  const model = element.model as unknown as {
    nodes: { id: string }[];
    removeNode(id: string): boolean;
    addNode(node: Record<string, unknown>): void;
  };
  for (const n of [...model.nodes]) model.removeNode(n.id);
  for (const s of specs)
    model.addNode({ id: s.id, type: 'process', x: s.x, y: s.y, width: 140, height: 80, data: { label: s.label }, ports: s.ports, ...s.extra });
  element.requestUpdate?.();
}
