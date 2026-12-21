import type { DiagramConnector } from '@warlockcode/warui-core/diagram/model';
import { findDiagramElements,stepDiagramMatch } from '@warlockcode/warui-core/diagram/search';
import { ensureDiagramRectVisible } from '@warlockcode/warui-core/diagram/viewport';
import { nodeLabel } from './diagram-constants.js';
import type { DiagramHost } from './diagram-host.js';

/** Executes stepMatch for WarDiagram. */
export function applyStepMatch(host: DiagramHost, direction: 1 | -1): boolean {
  const next = stepDiagramMatch(
    host.findIndex,
    host.findIds.length,
    direction,
    host.searchWrapAround,
  );
  if (next === undefined) return false;
  host.findIndex = next;
  activateMatch(host);
  return true;
}

/** Executes activateMatch for WarDiagram. */
export function activateMatch(host: DiagramHost): void {
  const id = host.findIds[host.findIndex];
  if (!id) return;
  const node = host.model.getNode(id);
  const connector = node ? undefined : host.getConnector(id);
  const target = node ?? (connector ? host.model.getNode(connector.source.nodeId) : undefined);
  if (target) host.ensureVisible(target.id, 24);
  const label = node ? nodeLabel(node) : id;
  host.findAnnouncement = `Match ${host.findIndex + 1} of ${host.findIds.length}: ${label}`;
  host.emit('active-match-change', {
    index: host.findIndex,
    id,
    total: host.findIds.length,
  });
}

/** Executes onFindInput for WarDiagram. */
export function onFindInput(host: DiagramHost, event: Event): void {
  const value = (event.target as HTMLInputElement).value;
  clearTimeout(host.findTimer);
  host.findTimer = setTimeout(() => host.find(value), 150);
}

/** Executes onFindKeyDown for WarDiagram. */
export function handleFindKeyDown(host: DiagramHost, event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    clearTimeout(host.findTimer);
    host.closeFind();
  } else if (event.key === 'Enter') {
    event.preventDefault();
    event.stopPropagation();
    clearTimeout(host.findTimer);
    const input = event.target as HTMLInputElement;
    if (input.value !== host.findQuery) host.find(input.value);
    else applyStepMatch(host, event.shiftKey ? -1 : 1);
  }
}

/** Handles onFrameKeyDown callback for WarDiagram. */
export function handleFrameKeyDown(host: DiagramHost, event: KeyboardEvent): void {
  if (!host.searchEnabled) return;
  if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'f') {
    event.preventDefault();
    host.openFind();
  } else if (event.key === 'F3') {
    event.preventDefault();
    applyStepMatch(host, event.shiftKey ? -1 : 1);
  }
}

/** Executes findClass for WarDiagram. */
export function findClass(host: DiagramHost, id: string): string {
  if (!host.findIds.length) return '';
  return host.findIds.includes(id) ? ' find-match' : ' find-other';
}

/** Executes findLinkClass for WarDiagram. */
export function findLinkClass(host: DiagramHost, c: DiagramConnector): string {
  if (!host.findIds.length) return '';
  const ids = host.findIds;
  if (ids.includes(c.id)) return ' find-match';
  return ids.includes(c.source.nodeId) && ids.includes(c.target.nodeId)
    ? ' find-link'
    : ' find-other';
}

/** Executes renderFindBar for WarDiagram. */
export function renderFindBar(host: DiagramHost) {
  return host.renderFeature('findBar');
}

/** Executes findOverlay for WarDiagram. */
export function findOverlay(host: DiagramHost) {
  return host.renderFeature('findBar', 'overlay');
}

/** Executes ensureVisible for WarDiagram. */
export function ensureVisible(host: DiagramHost, id: string, margin = 16): boolean {
  const node = host.model.getNode(id);
  if (!node) return false;
  host.setViewport(ensureDiagramRectVisible(host.viewport, node, margin), {
    animate: true,
  });
  return true;
}

/** Executes navigateBack for WarDiagram. */
export function navigateBack(host: DiagramHost): boolean {
  const viewport = host.viewportHistory.back();
  if (!viewport) return false;
  host.setViewport(viewport, { animate: true });
  return true;
}

/** Executes navigateForward for WarDiagram. */
export function navigateForward(host: DiagramHost): boolean {
  const viewport = host.viewportHistory.forward();
  if (!viewport) return false;
  host.setViewport(viewport, { animate: true });
  return true;
}

/** Executes find for WarDiagram. */
export function applyDiagramFind(host: DiagramHost, query: string): string[] {
  host.findQuery = query.slice(0, 500);
  host.findIds = findDiagramElements(
    host.model.nodes,
    host.model.connectors,
    host.findQuery,
    {
      caseSensitive: host.searchCaseSensitive,
      wholeWord: host.searchWholeWord,
      includeEdges: host.searchIncludeEdges,
    },
  );
  host.findIndex = host.findIds.length ? 0 : -1;
  host.emit('search-results', {
    query: host.findQuery,
    ids: host.findIds,
    total: host.findIds.length,
  });
  if (host.findIndex >= 0) activateMatch(host);
  return host.findIds;
}

/** Executes findNext for WarDiagram. */
export function applyDiagramFindNext(host: DiagramHost): boolean {
  return applyStepMatch(host, 1);
}

/** Executes findPrevious for WarDiagram. */
export function applyDiagramFindPrevious(host: DiagramHost): boolean {
  return applyStepMatch(host, -1);
}

/** Executes clearHighlights for WarDiagram. */
export function clearHighlights(host: DiagramHost): void {
  host.findQuery = '';
  host.findIds = [];
  host.findIndex = -1;
  host.findAnnouncement = '';
}
