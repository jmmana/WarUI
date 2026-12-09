import type { Example } from './examples.js';
import {
  createDiagramFeatureExample,
  type DiagramExampleElement,
  type DiagramFeatureExampleConfig,
} from './diagram-example.js';

/** Element surface used by the selection, pointer, tooltip and read-only examples. */
export type DiagramInteractionElement = DiagramExampleElement & {
  selectionMode: 'none' | 'single' | 'multiple';
  clearOnBackgroundClick: boolean;
  readOnly: boolean;
  tooltipEnabled: boolean;
  tooltipTargets: 'nodes' | 'links' | 'both';
  tooltipTextField: string;
  select(ids: readonly string[]): void;
  clearSelection(): void;
  selectAll(): void;
};

/** Diagram example with a live readout of the last payload of the named events. */
export function createDiagramInteractionExample(
  config: DiagramFeatureExampleConfig & {
    events: readonly string[];
    actions?: readonly { label: string; run(element: DiagramInteractionElement): void }[];
    apply?(element: DiagramInteractionElement, values: Readonly<Record<string, string | number | boolean>>): void;
  },
): Example {
  return createDiagramFeatureExample({
    ...config,
    setup(element, values, target) {
      const el = element as DiagramInteractionElement;
      config.apply?.(el, values);
      const doc = target.ownerDocument;
      const bar = doc.createElement('div');
      for (const action of config.actions ?? []) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = action.label;
        button.addEventListener('click', () => action.run(el));
        bar.append(button);
      }
      const log = doc.createElement('pre');
      log.setAttribute('aria-live', 'polite');
      log.textContent = 'No events yet.';
      for (const name of config.events)
        element.addEventListener(`war-${name}`, (event) => {
          const detail = (event as CustomEvent).detail as Record<string, unknown>;
          log.textContent = `${name}\n${JSON.stringify(detail, (key, value) => (key === 'originalEvent' || key === 'item' ? undefined : value), 2)}`;
        });
      target.append(bar, log);
      config.setup?.(element, values, target);
    },
  });
}
