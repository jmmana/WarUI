import { createDiagramModel } from '@warlockcode/warui-core';
import type { DiagramNode } from '@warlockcode/warui-core';
import type { Example } from './examples.js';
import {
  createDiagramFeatureExample,
  type DiagramExampleElement,
  type DiagramFeatureExampleConfig,
} from './diagram-example.js';

/** Element surface for the layer, z-order and selection-tool examples. */
export type DiagramLayersElement = DiagramExampleElement & {
  layers: readonly {
    id: string;
    name: string;
    visible: boolean;
    locked: boolean;
    opacity: number;
  }[];
  activeLayer: string;
  connectorLayer: 'below' | 'above';
  nudgeStep: number;
  soloLayer: string | undefined;
  lockIndicators: boolean;
  editPolicy:
    ((request: { action: string; id: string }) => boolean) | undefined;
  can(id: string, action: string): boolean;
  setNodeLockFlags(ids: readonly string[], flags: Record<string, boolean>): void;
  normalizeZOrder(): boolean;
  dragAxis: 'both' | 'x' | 'y';
  selectableTypes: readonly string[] | undefined;
  addLayer(id: string, name?: string): boolean;
  renameLayer(id: string, name: string): boolean;
  removeLayer(id: string): boolean;
  setLayerVisible(id: string, visible: boolean): boolean;
  setLayerLocked(id: string, locked: boolean): boolean;
  setLayerOpacity(id: string, opacity: number): boolean;
  moveLayer(id: string, index: number): boolean;
  moveToLayer(ids: readonly string[], layerId: string): number;
  setNodeLocked(ids: readonly string[], locked: boolean): void;
  getNodeLayer(id: string): string | undefined;
  arrange(
    action: 'forward' | 'backward' | 'front' | 'back',
    ids?: readonly string[],
  ): boolean;
  select(ids: readonly string[]): void;
  getSelection(): string[];
  invertSelection(): void;
  selectAll(): void;
  clearSelection(): void;
  nudge(dx: number, dy: number): number;
  undo(): boolean;
  redo(): boolean;
  readOnly: boolean;
  selectionMode: 'none' | 'single' | 'multiple';
  model: ReturnType<typeof createDiagramModel> & { nodes: DiagramNode[] };
};

/** Six overlapping cards, so stacking and layers are visible. */
export function layerDemoNodes(): DiagramNode[] {
  const colors = ['A', 'B', 'C', 'D', 'E', 'F'];
  return colors.map((label, i) => ({
    id: label.toLowerCase(),
    type: 'process',
    x: 40 + i * 70,
    y: 50 + (i % 2) * 40,
    width: 150,
    height: 80,
    data: { label },
  }));
}

export interface DiagramLayersExampleConfig extends Omit<
  DiagramFeatureExampleConfig,
  'setup'
> {
  /** Prepares the element once, e.g. adds layers and assigns nodes. */
  init?(
    element: DiagramLayersElement,
    values: Readonly<Record<string, string | number | boolean>>,
  ): void;
  /** Applies the control values; runs on every render. */
  apply?(
    element: DiagramLayersElement,
    values: Readonly<Record<string, string | number | boolean>>,
  ): void;
  actions?: readonly {
    label: string;
    run(element: DiagramLayersElement): void;
  }[];
  /** Text shown under the buttons after every change. */
  readout?(element: DiagramLayersElement): string;
}

export function createDiagramLayersExample(
  config: DiagramLayersExampleConfig,
): Example {
  return createDiagramFeatureExample({
    ...config,
    setup(element, values, target) {
      const el = element as DiagramLayersElement;
      el.model = createDiagramModel({
        nodes: layerDemoNodes(),
        connectors: [
          { id: 'ab', source: { nodeId: 'a' }, target: { nodeId: 'c' } },
          { id: 'cd', source: { nodeId: 'c' }, target: { nodeId: 'e' } },
        ],
      }) as DiagramLayersElement['model'];
      config.init?.(el, values);
      config.apply?.(el, values);
      const doc = target.ownerDocument;
      const bar = doc.createElement('div');
      const out = doc.createElement('pre');
      out.setAttribute('aria-live', 'polite');
      const refresh = () => {
        out.textContent = config.readout
          ? config.readout(el)
          : `order ${el.model.nodes.map((n) => n.id).join(' ')} | selected ${el.getSelection().join(' ') || 'none'}`;
      };
      for (const action of config.actions ?? []) {
        const button = doc.createElement('button');
        button.type = 'button';
        button.textContent = action.label;
        button.addEventListener('click', () => {
          action.run(el);
          refresh();
        });
        bar.append(button);
      }
      for (const name of [
        'selection-change',
        'layer-add',
        'layer-change',
        'layer-remove',
        'layer-assign',
        'arrange',
        'node-move',
      ])
        el.addEventListener(`war-${name}`, refresh);
      target.append(bar, out);
      refresh();
    },
  });
}
