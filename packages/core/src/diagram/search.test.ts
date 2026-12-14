import { describe, expect, it } from 'vitest';
import {
  findDiagramElements,
  matchesDiagramText,
  stepDiagramMatch,
} from './search.js';
import type { DiagramConnector, DiagramNode } from './model.js';

const node = (id: string, x: number, y: number, label: string) =>
  ({ id, x, y, width: 10, height: 10, data: { label } }) as unknown as DiagramNode;

describe('diagram search', () => {
  it('is case and accent insensitive by default', () => {
    expect(matchesDiagramText('Factura Électrica', 'electrica')).toBe(true);
    expect(matchesDiagramText('Invoice', 'INVOICE', { caseSensitive: true })).toBe(false);
  });
  it('honours whole word', () => {
    expect(matchesDiagramText('invoice_line', 'invoice', { wholeWord: true })).toBe(false);
    expect(matchesDiagramText('an invoice here', 'invoice', { wholeWord: true })).toBe(true);
  });
  it('truncates queries over 500 characters and ignores empty ones', () => {
    expect(matchesDiagramText('a'.repeat(600), 'a'.repeat(700))).toBe(true);
    expect(findDiagramElements([node('a', 0, 0, 'a')], [], '  ')).toEqual([]);
  });
  it('returns ids in reading order, edges optionally', () => {
    const nodes = [node('b', 50, 0, 'invoice b'), node('a', 0, 0, 'invoice a'), node('c', 0, 40, 'invoice c')];
    const edge = { id: 'e', source: { nodeId: 'a' }, target: { nodeId: 'b' }, labels: [{ text: 'invoice link' }] } as DiagramConnector;
    expect(findDiagramElements(nodes, [edge], 'invoice')).toEqual(['a', 'b', 'c']);
    expect(findDiagramElements(nodes, [edge], 'invoice', { includeEdges: true })).toEqual(['a', 'e', 'b', 'c']);
  });
  it('steps with and without wrap', () => {
    expect(stepDiagramMatch(2, 3, 1, true)).toBe(0);
    expect(stepDiagramMatch(2, 3, 1, false)).toBeUndefined();
    expect(stepDiagramMatch(0, 3, -1, true)).toBe(2);
    expect(stepDiagramMatch(0, 0, 1, true)).toBeUndefined();
  });
});
