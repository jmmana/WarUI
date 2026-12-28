import type { DiagramNode } from '@warlockcode/warui-core/diagram/model';

export type ErEditor =
  | { kind: 'edge'; id: string; x: number; y: number }
  | { kind: 'column'; nodeId: string; columnId: string; x: number; y: number }
  | { kind: 'table'; nodeId: string; x: number; y: number };

export type { DiagramTableOptions } from '@warlockcode/warui-core/diagram/er-types';

export type SelectionSource = 'user' | 'api' | 'keyboard';

/**
 * Draws one node in SVG and PNG exports: SVG markup or an SVG element, with
 * `0 0` at the node's top left corner, or nothing to keep the default drawing.
 * `element` is the child slotted over the node.
 */
export type DiagramExportNode = (context: {
  node: DiagramNode;
  width: number;
  height: number;
  element: Element | null;
}) => string | SVGElement | null | undefined;

export interface DiagramSvgOptions {
  /** Space around the content in model units. Defaults to 24. */
  padding?: number;
  /** `surface` (default, the current canvas colour), `transparent` or any CSS colour. */
  background?: string;
  /** Resolve theme colours into each element (default true). */
  inlineStyles?: boolean;
  title?: string;
  description?: string;
}

export interface DiagramPngOptions {
  scale?: number;
  dpi?: number;
  padding?: number;
  background?: string;
  /** Largest output in pixels; defaults to 16 777 216. */
  maxPixels?: number;
}
