import type { PivotProvider, PivotMembersResponse } from './pivot-sources-provider-types.js';

// -------------------------------------------------------------------- cube

export interface CubeLevel {
  name: string;
  caption?: string;
}

export interface CubeDimension {
  name: string;
  caption?: string;
  levels: CubeLevel[];
}

export interface CubeMeasure {
  name: string;
  caption?: string;
  format?: unknown;
}

export interface CubeMetadata {
  dimensions: CubeDimension[];
  measures: CubeMeasure[];
}

export interface CubeProvider extends PivotProvider {
  getCubes(): Promise<string[]>;
  getCubeMetadata(cube: string): Promise<CubeMetadata>;
  getLevelMembers(request: {
    cube: string;
    dimension: string;
    level: string;
    parentPath: string[];
  }): Promise<PivotMembersResponse>;
}


export interface WarPivotGridCubeField {
  name: string;
  caption: string;
  kind: 'dimension' | 'level' | 'measure';
  children?: WarPivotGridCubeField[];
  format?: unknown;
}


/** The field list tree of one cube, exactly as the metadata describes it. */
export function cubeFields(meta: CubeMetadata): WarPivotGridCubeField[] {
  return [
    ...meta.dimensions.map((d) => ({
      name: d.name,
      caption: d.caption ?? d.name,
      kind: 'dimension' as const,
      children: d.levels.map((l) => ({
        name: `${d.name}.${l.name}`,
        caption: l.caption ?? l.name,
        kind: 'level' as const,
      })),
    })),
    ...meta.measures.map((m) => ({
      name: m.name,
      caption: m.caption ?? m.name,
      kind: 'measure' as const,
      ...(m.format === undefined ? {} : { format: m.format }),
    })),
  ];
}


/** A server-defined measure format applies unless the caller overrides it. */
export function resolveCubeFormat(
  measure: CubeMeasure,
  override?: unknown,
): unknown {
  return override ?? measure.format;
}
