export type ErEditor =
  | { kind: 'edge'; id: string; x: number; y: number }
  | { kind: 'column'; nodeId: string; columnId: string; x: number; y: number }
  | { kind: 'table'; nodeId: string; x: number; y: number };

export type { DiagramTableOptions } from '@warlockcode/warui-core/diagram/er-types';

export type SelectionSource = 'user' | 'api' | 'keyboard';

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
