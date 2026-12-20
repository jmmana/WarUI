import { type DiagramConnector } from '@warlockcode/warui-core/diagram/model';
import { DiagramBaseExport } from './diagram-base-export.js';
import { activateMatch,clearHighlights,ensureVisible,find,findClass,findLinkClass,findNext,findOverlay,findPrevious,navigateBack,navigateForward,onFindInput,onFindKeyDown,onFrameKeyDown,renderFindBar,stepMatch } from './diagram-find.js';
import { getDiagramHost } from './diagram-host.js';

export class DiagramBaseFind extends DiagramBaseExport {
  /** Ids of the elements whose label matches, in reading order. */
  find(query: string): string[] { return find(getDiagramHost(this), query); }

  findNext(): boolean { return findNext(getDiagramHost(this)); }

  findPrevious(): boolean { return findPrevious(getDiagramHost(this)); }

  /** Removes the search highlights without touching the model. */
  clearHighlights(): void { clearHighlights(getDiagramHost(this)); }

  private stepMatch(direction: 1 | -1): boolean { return stepMatch(getDiagramHost(this), direction); }

  private activateMatch(): void { activateMatch(getDiagramHost(this)); }

  private onFindInput(event: Event): void { onFindInput(getDiagramHost(this), event); }

  private onFindKeyDown(event: KeyboardEvent): void { onFindKeyDown(getDiagramHost(this), event); }

  private onFrameKeyDown = (event: KeyboardEvent): void => onFrameKeyDown(getDiagramHost(this), event);

  private findClass(id: string): string { return findClass(getDiagramHost(this), id); }

  private findLinkClass(c: DiagramConnector): string { return findLinkClass(getDiagramHost(this), c); }

  private renderFindBar() { return renderFindBar(getDiagramHost(this)); }

  private findOverlay() { return findOverlay(getDiagramHost(this)); }

  ensureVisible(id: string, margin = 16): boolean { return ensureVisible(getDiagramHost(this), id, margin); }

  navigateBack(): boolean { return navigateBack(getDiagramHost(this)); }

  navigateForward(): boolean { return navigateForward(getDiagramHost(this)); }
}
