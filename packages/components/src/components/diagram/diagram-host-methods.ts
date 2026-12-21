import { type TemplateResult } from 'lit';
import type { DiagramModelSnapshot, DiagramNode } from '@warlockcode/warui-core/diagram/model';
import type { DiagramNodeState, DiagramResolvedStyle } from '@warlockcode/warui-core/diagram/style';
import type { ErEditor, SelectionSource } from './diagram-types.js';

/** Private methods of WarDiagram. */
export interface DiagramHostMethods {
  updated(changed: Map<PropertyKey, unknown>): void;
  applyTheme(): void;
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  onFindInput(event: Event): void;
  handleFindKeyDownEvent(event: KeyboardEvent): void;
  willUpdate(changed: Map<PropertyKey, unknown>): void;
  resolveStyle(node: DiagramNode, states: readonly DiagramNodeState[]): DiagramResolvedStyle;
  commitSelection(nodeIds: readonly string[], connectorIds: readonly string[], source: SelectionSource): boolean;
  setSnapshot(snapshot?: DiagramModelSnapshot): void;
  handleReconnect(from: { nodeId: string; portId: string; reconnect?: { id: string; end: 'source' | 'target' }; }, hit: { nodeId: string; portId: string }): void;
  editorStyle(editor: ErEditor): string;
  renderPaintedNode(node: DiagramNode, path: string, index: number, defs: Map<string, { id: string; template: TemplateResult }>): { shape: Record<string, string>; stroke: Record<string, string>; group: Record<string, string>; alignment: string; patterned: boolean; label: string | undefined; };
  render(): TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
}
