import { DiagramBaseExport } from './diagram-base-export.js';
import { clearHighlights, ensureVisible, applyDiagramFind, applyDiagramFindNext, applyDiagramFindPrevious, navigateBack, navigateForward, onFindInput, handleFindKeyDown, handleFrameKeyDown } from './diagram-find.js';
import { getDiagramHost } from './diagram-host.js';

export class DiagramBaseFind extends DiagramBaseExport {
  /** Ids of the elements whose label matches, in reading order. */
  find(query: string): string[] { return applyDiagramFind(getDiagramHost(this), query); }

  findNext(): boolean { return applyDiagramFindNext(getDiagramHost(this)); }

  findPrevious(): boolean { return applyDiagramFindPrevious(getDiagramHost(this)); }

  /** Removes the search highlights without touching the model. */
  clearHighlights(): void { clearHighlights(getDiagramHost(this)); }

  private onFindInput(event: Event): void { onFindInput(getDiagramHost(this), event); }

  private handleFindKeyDownEvent(event: KeyboardEvent): void { handleFindKeyDown(getDiagramHost(this), event); }

  private handleFrameKeyDownEvent = (event: KeyboardEvent): void => handleFrameKeyDown(getDiagramHost(this), event);

  ensureVisible(id: string, margin = 16): boolean { return ensureVisible(getDiagramHost(this), id, margin); }

  navigateBack(): boolean { return navigateBack(getDiagramHost(this)); }

  navigateForward(): boolean { return navigateForward(getDiagramHost(this)); }
}
