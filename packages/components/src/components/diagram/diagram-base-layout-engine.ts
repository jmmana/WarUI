import type { DiagramLayoutOptions } from '@warlockcode/warui-core/diagram/layout';
import { DiagramBaseLayers } from './diagram-base-layers.js';
import { getDiagramHost } from './diagram-host.js';
import { applyLayoutPositions,autoLayout,exportJson,getLayoutPositions,importJson,layoutSelection,runLayout,saveToJSON,tweenNodes } from './diagram-layout-engine.js';

export class DiagramBaseLayoutEngine extends DiagramBaseLayers {
  /**
   * Arranges all nodes with the algorithm in `layout`, overridden by `overrides`.
   * `viewportAfter` decides the view: fitAll (default), keepCurrent, keepFocused
   * (the focused or selected node stays at the same screen position) or centerFocused.
   * Fires `war-layout-end`.
   */
  runLayout(overrides: DiagramLayoutOptions = {}): void { runLayout(getDiagramHost(this), overrides); }

  /** Moves the nodes to `target` over `duration` ms; each frame replaces the previous tween. */
  private tweenNodes(target: Map<string, { x: number; y: number }>, duration: number): void { tweenNodes(getDiagramHost(this), target, duration); }

  /** Lays out only the selected nodes, anchored where they were (A06-F18). */
  layoutSelection(overrides: DiagramLayoutOptions = {}): void { layoutSelection(getDiagramHost(this), overrides); }

  /** Current node positions keyed by id, for saving a layout (A06-F25). */
  getLayoutPositions(): Record<string, { x: number; y: number }> { return getLayoutPositions(getDiagramHost(this)); }

  /** Restores positions made by getLayoutPositions(); unknown ids are skipped. Returns how many moved. */
  applyLayoutPositions(positions: Record<string, { x: number; y: number }>): number { return applyLayoutPositions(getDiagramHost(this), positions); }

  /** Arranges the tables in left-to-right layers following the relationships. */
  autoLayout(): void { autoLayout(getDiagramHost(this)); }

  exportJson(): string { return exportJson(getDiagramHost(this)); }

  /** Replaces the diagram with a JSON document made by exportJson(); throws on invalid input. */
  importJson(text: string): void { importJson(getDiagramHost(this), text); }

  /**
   * JSON text of the diagram. Fires `war-serialize` with the text.
   * @param options.includeViewport Include pan and zoom (default true).
   * @param options.pretty Indent with two spaces (default false).
   */
  saveToJSON(options: { includeViewport?: boolean; pretty?: boolean } = {}): string { return saveToJSON(getDiagramHost(this), options); }
}
