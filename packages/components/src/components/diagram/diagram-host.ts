import type { WarElement } from '../../base/war-element.js';
import type { DiagramHostGetters } from './diagram-host-getters.js';
import type { DiagramHostMethods } from './diagram-host-methods.js';
import type { DiagramHostState } from './diagram-host-state.js';
import type { WarDiagram } from './war-diagram.js';

/** Private members of WarDiagram that the split files use. */
export interface DiagramInternals extends DiagramHostState, DiagramHostGetters, DiagramHostMethods {}

/** WarDiagram as the split files see it: its public members plus DiagramInternals. */
export type DiagramHost = Pick<WarDiagram, keyof WarDiagram> & DiagramInternals;

/** Gives the split files typed access to the element's private members. */
export function getDiagramHost(element: WarElement): DiagramHost {
  return element as unknown as DiagramHost;
}
