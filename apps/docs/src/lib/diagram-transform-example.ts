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
};

type Values = Readonly<Record<string, string | number | boolean>>;

/** Diagram example that configures `transformOptions`, optionally preselecting nodes. */
export function createDiagramTransformExample(
  config: Omit<DiagramFeatureExampleConfig, 'setup'> & {
    events: readonly string[];
    select?: readonly string[];
    options(values: Values): DiagramTransformOptions;
    apply?(element: DiagramTransformElement, values: Values): void;
  },
): Example {
  return createDiagramInteractionExample({
    ...config,
    apply(element, values) {
      const el = element as DiagramTransformElement;
      el.selectionMode = 'multiple';
      el.transformOptions = config.options(values);
      if (config.select) el.select([...config.select]);
      config.apply?.(el, values);
    },
  });
}
