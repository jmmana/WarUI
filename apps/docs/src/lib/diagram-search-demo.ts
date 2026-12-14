import { createDiagramModel } from '@warlockcode/warui-core';
import type { DiagramExampleElement } from './diagram-example.js';

export interface SearchDemoElement extends DiagramExampleElement {
  searchEnabled: boolean;
  searchCaseSensitive: boolean;
  searchWholeWord: boolean;
  searchIncludeEdges: boolean;
  searchDimNonMatches: boolean;
  searchDimOpacity: number;
  searchWrapAround: boolean;
  searchAutoFocusMatch: boolean;
  find(query: string): string[];
  findNext(): boolean;
  findPrevious(): boolean;
  openFind(): void;
  closeFind(): void;
  clearHighlights(): void;
}

const NAMES = ['service', 'db', 'queue', 'cache', 'gateway'];

/** A grid of labelled nodes; every 21st carries a TODO note. */
export function buildSearchModel(count = 250) {
  const model = createDiagramModel();
  for (let i = 0; i < count; i += 1) {
    const todo = i % 21 === 5;
    model.addNode({
      id: `n${i}`,
      type: 'process',
      x: (i % 25) * 180,
      y: Math.floor(i / 25) * 110,
      width: 140,
      height: 56,
      data: {
        label: todo ? `TODO ${i}` : `${NAMES[i % NAMES.length]} ${i}`,
      },
    });
  }
  return model;
}

export function applySearchDemo(
  element: SearchDemoElement,
  values: Readonly<Record<string, string | number | boolean>>,
  query: string,
): void {
  element.model = buildSearchModel();
  element.searchEnabled = true;
  if (typeof values.caseSensitive === 'boolean')
    element.searchCaseSensitive = values.caseSensitive;
  if (typeof values.wholeWord === 'boolean')
    element.searchWholeWord = values.wholeWord;
  if (typeof values.includeEdges === 'boolean')
    element.searchIncludeEdges = values.includeEdges;
  if (typeof values.dim === 'boolean') element.searchDimNonMatches = values.dim;
  if (typeof values.dimOpacity === 'number')
    element.searchDimOpacity = values.dimOpacity;
  if (typeof values.wrap === 'boolean') element.searchWrapAround = values.wrap;
  if (typeof values.autoFocus === 'boolean')
    element.searchAutoFocusMatch = values.autoFocus;
  if (query) void Promise.resolve().then(() => element.find(query));
}
