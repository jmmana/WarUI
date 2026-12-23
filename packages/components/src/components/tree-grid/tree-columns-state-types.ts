import type { TreeColumnDef, TreePinSide } from './tree-columns-types.js';

/** A leaf column with the layout facts the grid needs. */
export interface TreeLeaf {
  readonly id: string;
  readonly def: TreeColumnDef;
  readonly path: readonly string[];
  readonly field: string;
}

export interface TreeGroupCell {
  readonly id: string;
  readonly def: TreeColumnDef;
  readonly depth: number;
  readonly start: number;
  readonly span: number;
  readonly width: number;
  readonly path: readonly string[];
}


export interface TreeColumnsHost {
  warn(message: string): void;
  emit(name: string, detail: unknown): void;
  changed(): void;
}


export interface TreeColumnState {
  version: number;
  columns: {
    id: string;
    width?: number;
    hidden?: boolean;
    pinned?: TreePinSide | null;
  }[];
  order: string[];
  collapsedGroups: string[];
}


export const norm = (s: string) =>
  s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
