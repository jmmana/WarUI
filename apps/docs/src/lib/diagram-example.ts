import {
  createDiagramModel,
  diagramModelToScreen,
  diagramScreenToModel,
  deserializeDiagram,
  serializeDiagram,
} from '@warlockcode/warui-core';
import type { DiagramNode } from '@warlockcode/warui-core';
import type { Example, Framework } from './examples.js';
import { defineElementExample } from './element-example.js';

export interface DiagramExampleElement extends HTMLElement {
  model: ReturnType<typeof createDiagramModel>;
  viewport: {
    x: number;
    y: number;
    zoom: number;
    width: number;
    height: number;
  };
  canvasMode: 'bounded' | 'infinite';
  background: 'grid' | 'plain';
  minZoom: number;
  maxZoom: number;
  canvasWidth: number;
  canvasHeight: number;
  panEnabled: boolean;
  panTriggers: readonly (
    'empty-drag' | 'space-drag' | 'middle-drag' | 'right-drag'
  )[];
  panBoundsMode: 'none' | 'content' | 'pages';
  panBoundsSlack: number;
  showScrollbars: boolean;
  virtualizationEnabled: boolean;
  virtualizationBuffer: number;
  adaptiveGrid: boolean;
  clampNodesToCanvas: boolean;
  pageWidth: number;
  pageHeight: number;
  autoExpandPages: boolean;
  showMinimap: boolean;
  autoPanEnabled: boolean;
  autoPanEdgeSize: number;
  autoPanMaxSpeed: number;
  touchOneFingerAction: 'pan' | 'select' | 'none';
  touchInertia: boolean;
  touchInertiaFriction: number;
  motionPolicy: 'system' | 'always' | 'never';
  selectedIds: string[];
  relationshipRouting: 'orthogonal' | 'curved' | 'straight';
  allowSelfReference: boolean;
  motion: boolean;
  animatedEdges: boolean;
  nodeFields: Record<string, string>;
  edgeFields: Record<string, string>;
  reconcile: 'byKey' | 'replace';
  preserveLayoutOnUpdate: boolean;
  setData(
    nodes: readonly Record<string, unknown>[],
    edges?: readonly Record<string, unknown>[],
  ): void;
  saveToJSON(options?: { includeViewport?: boolean; pretty?: boolean }): string;
  loadFromJSON(
    doc: string | object,
    options?: { mode?: 'replace' | 'merge'; strict?: boolean },
  ): { ok: boolean; errors: { path: string; message: string }[] };
  exportJson(): string;
  importJson(text: string): void;
  autoLayout(): void;
  showTypes: boolean;
  layout: Record<string, unknown>;
  runLayout(overrides?: Record<string, unknown>): void;
  getLayout(): Record<string, unknown>;
  exportSvg(
    options?:
      | number
      | {
          padding?: number;
          background?: string;
          inlineStyles?: boolean;
          title?: string;
          description?: string;
        },
  ): string;
  exportPng(
    options?:
      | number
      | {
          scale?: number;
          dpi?: number;
          padding?: number;
          background?: string;
          maxPixels?: number;
        },
  ): Promise<Blob>;
  groupPadding: number;
  showGroupBorder: boolean;
  collapsedSize: { width: number; height: number };
  getChildren(groupId: string): string[];
  getParent(id: string): string | undefined;
  setParent(id: string, parentId: string | null): void;
  collapseGroup(id: string): void;
  expandGroup(id: string): void;
  toggleGroup(id: string): void;
  collapseAllGroups(): void;
  expandAllGroups(): void;
  addNode(node: DiagramNode): void;
  nodes: unknown;
  connectors: unknown;
  fitToContent(): void;
  fitToSelection(): void;
  panBy(deltaX: number, deltaY: number): void;
  zoomAt(zoom: number, x?: number, y?: number): void;
  setViewport(viewport: DiagramExampleElement['viewport']): void;
  ensureVisible(nodeId: string): boolean;
}

export interface DiagramFeatureExampleConfig {
  featureId: string;
  title: string;
  description: string;
  expectedBehavior: string;
  controls?: Example['controls'];
  setup?: (
    element: DiagramExampleElement,
    values: Readonly<Record<string, string | number | boolean>>,
    target: HTMLElement,
  ) => void;
}

const elementExample = defineElementExample({
  tag: 'war-diagram',
  names: {
    html: 'war-diagram',
    react: 'WarDiagram',
    angular: 'war-diagram-angular',
    vue: 'WarDiagram',
    blazor: 'WarDiagram',
  },
});

const nodes: DiagramNode[] = [
  {
    id: 'start',
    type: 'process',
    x: 40,
    y: 80,
    width: 140,
    height: 64,
    data: { label: 'Start' },
  },
  {
    id: 'review',
    type: 'process',
    x: 260,
    y: 80,
    width: 140,
    height: 64,
    data: { label: 'Review' },
  },
  {
    id: 'finish',
    type: 'process',
    x: 480,
    y: 80,
    width: 140,
    height: 64,
    data: { label: 'Finish' },
  },
];

const model = createDiagramModel({
  nodes,
  connectors: [
    {
      id: 'start-review',
      source: { nodeId: 'start' },
      target: { nodeId: 'review' },
    },
    {
      id: 'review-finish',
      source: { nodeId: 'review' },
      target: { nodeId: 'finish' },
    },
  ],
});

export function createDiagramFeatureExample(
  config: DiagramFeatureExampleConfig,
): Example {
  const example = elementExample.example(
    {
      featureId: config.featureId,
      title: config.title,
      description: config.description,
      expectedBehavior: config.expectedBehavior,
      controls: config.controls ?? [],
      render(target, values) {
        const element = target.ownerDocument.createElement(
          'war-diagram',
        ) as DiagramExampleElement;
        element.setAttribute('label', config.title);
        element.model = createDiagramModel(model.getSnapshot());
        element.style.blockSize = '26rem';
        const mode = values.canvasMode;
        if (mode === 'bounded' || mode === 'infinite')
          element.canvasMode = mode;
        if (values.background === 'plain') element.background = 'plain';
        if (values.background === 'grid') element.background = 'grid';
        if (typeof values.minZoom === 'number')
          element.minZoom = values.minZoom;
        if (typeof values.maxZoom === 'number')
          element.maxZoom = values.maxZoom;
        if (typeof values.canvasWidth === 'number')
          element.canvasWidth = values.canvasWidth;
        if (typeof values.canvasHeight === 'number')
          element.canvasHeight = values.canvasHeight;
        if (typeof values.panEnabled === 'boolean')
          element.panEnabled = values.panEnabled;
        if (typeof values.panTrigger === 'string')
          element.panTriggers = [
            values.panTrigger as DiagramExampleElement['panTriggers'][number],
          ];
        if (typeof values.panBoundsMode === 'string')
          element.panBoundsMode =
            values.panBoundsMode as DiagramExampleElement['panBoundsMode'];
        if (typeof values.panBoundsSlack === 'number')
          element.panBoundsSlack = values.panBoundsSlack;
        if (typeof values.showScrollbars === 'boolean')
          element.showScrollbars = values.showScrollbars;
        if (typeof values.virtualizationEnabled === 'boolean')
          element.virtualizationEnabled = values.virtualizationEnabled;
        if (typeof values.virtualizationBuffer === 'number')
          element.virtualizationBuffer = values.virtualizationBuffer;
        if (typeof values.adaptiveGrid === 'boolean')
          element.adaptiveGrid = values.adaptiveGrid;
        if (typeof values.clampNodesToCanvas === 'boolean')
          element.clampNodesToCanvas = values.clampNodesToCanvas;
        if (typeof values.pageWidth === 'number')
          element.pageWidth = values.pageWidth;
        if (typeof values.pageHeight === 'number')
          element.pageHeight = values.pageHeight;
        if (typeof values.autoExpandPages === 'boolean')
          element.autoExpandPages = values.autoExpandPages;
        if (typeof values.showMinimap === 'boolean')
          element.showMinimap = values.showMinimap;
        if (typeof values.autoPanEnabled === 'boolean')
          element.autoPanEnabled = values.autoPanEnabled;
        if (typeof values.autoPanEdgeSize === 'number')
          element.autoPanEdgeSize = values.autoPanEdgeSize;
        if (typeof values.autoPanMaxSpeed === 'number')
          element.autoPanMaxSpeed = values.autoPanMaxSpeed;
        if (typeof values.touchOneFingerAction === 'string')
          element.touchOneFingerAction =
            values.touchOneFingerAction as DiagramExampleElement['touchOneFingerAction'];
        if (typeof values.touchInertia === 'boolean')
          element.touchInertia = values.touchInertia;
        if (typeof values.touchInertiaFriction === 'number')
          element.touchInertiaFriction = values.touchInertiaFriction;
        if (typeof values.motionPolicy === 'string')
          element.motionPolicy =
            values.motionPolicy as DiagramExampleElement['motionPolicy'];
        if (typeof values.relationshipRouting === 'string')
          element.relationshipRouting =
            values.relationshipRouting as DiagramExampleElement['relationshipRouting'];
        if (typeof values.motion === 'boolean') element.motion = values.motion;
        if (typeof values.animatedEdges === 'boolean')
          element.animatedEdges = values.animatedEdges;
        if (typeof values.allowSelfReference === 'boolean')
          element.allowSelfReference = values.allowSelfReference;
        target.replaceChildren(element);
        config.setup?.(element, values, target);
      },
    },
    (frame: Framework) =>
      elementExample.source(frame, '', [['aria-label', config.title]]),
  );
  return { ...example, status: 'experimental' };
}

export function addDiagramEventReadout(
  target: HTMLElement,
  element: DiagramExampleElement,
): HTMLElement {
  const readout = target.ownerDocument.createElement('output');
  readout.setAttribute('aria-live', 'polite');
  readout.textContent = `Viewport: ${Math.round(element.viewport.x)}, ${Math.round(element.viewport.y)}, ${Math.round(element.viewport.zoom * 100)}%`;
  element.addEventListener('war-viewport-change', () => {
    readout.textContent = `Viewport: ${Math.round(element.viewport.x)}, ${Math.round(element.viewport.y)}, ${Math.round(element.viewport.zoom * 100)}%`;
  });
  target.append(readout);
  return readout;
}

export function addDiagramPersistenceControls(
  target: HTMLElement,
  element: DiagramExampleElement,
): void {
  const doc = target.ownerDocument;
  const status = doc.createElement('output');
  status.setAttribute('aria-live', 'polite');
  const save = doc.createElement('button');
  save.type = 'button';
  save.textContent = 'Save view';
  save.addEventListener('click', () => {
    doc.defaultView?.localStorage.setItem(
      'war-diagram-example',
      serializeDiagram(element.model, element.viewport),
    );
    status.textContent = 'Saved versioned diagram state';
  });
  const restore = doc.createElement('button');
  restore.type = 'button';
  restore.textContent = 'Restore view';
  restore.addEventListener('click', () => {
    const saved = doc.defaultView?.localStorage.getItem('war-diagram-example');
    if (!saved) {
      status.textContent = 'Save a view first';
      return;
    }
    const state = deserializeDiagram(saved);
    element.model = createDiagramModel(state.model);
    if (state.viewport) element.setViewport(state.viewport);
    status.textContent = `Restored version ${state.version}`;
  });
  target.append(save, restore, status);
}

export function diagramCoordinateRoundTrip(
  element: DiagramExampleElement,
  point: { x: number; y: number },
): { x: number; y: number } {
  return diagramModelToScreen(
    element.viewport,
    diagramScreenToModel(element.viewport, point),
  );
}
