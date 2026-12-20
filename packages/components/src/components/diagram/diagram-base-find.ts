import { DiagramBaseExport } from './diagram-base-export.js';
import { clearHighlights, ensureVisible, getSrc, getNext, getPrevious, navigateBack, navigateForward, handleFrameKeyDown } from './diagram-find.js';
import { getDiagramHost } from './diagram-host.js';

export class DiagramBaseFind extends DiagramBaseExport {
  /** Ids of the elements whose label matches, in reading order. */
  find(query: string): string[] { return getSrc(getDiagramHost(this), query); }

  findNext(): boolean { return getNext(getDiagramHost(this)); }

  findPrevious(): boolean { return getPrevious(getDiagramHost(this)); }

  /** Removes the search highlights without touching the model. */
  clearHighlights(): void { clearHighlights(getDiagramHost(this)); }

  private handleFrameKeyDownEvent = (event: KeyboardEvent): void => handleFrameKeyDown(getDiagramHost(this), event);

  ensureVisible(id: string, margin = 16): boolean { return ensureVisible(getDiagramHost(this), id, margin); }

  navigateBack(): boolean { return navigateBack(getDiagramHost(this)); }

  navigateForward(): boolean { return navigateForward(getDiagramHost(this)); }
}
