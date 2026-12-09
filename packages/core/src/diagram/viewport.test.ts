import { describe, expect, it } from 'vitest';
import {
  assertDiagramViewport,
  calculateDiagramEdgePan,
  constrainDiagramViewport,
  createDiagramViewport,
  diagramModelToScreen,
  diagramScreenToModel,
  ensureDiagramRectVisible,
  fitDiagramViewportToRect,
  fitDiagramViewportToSelection,
  getDiagramVisibleRect,
  getDiagramContentBounds,
  getDiagramVisibleNodes,
  panDiagramViewport,
  resizeDiagramViewport,
  zoomDiagramViewportAt,
} from './index.js';

describe('diagram viewport', () => {
  it('creates and validates finite viewport states', () => {
    expect(createDiagramViewport(800, 600)).toEqual({ x: 0, y: 0, zoom: 1, width: 800, height: 600 });
    expect(() => createDiagramViewport(-1, 20)).toThrow(RangeError);
    expect(() => assertDiagramViewport({ x: 0, y: 0, zoom: 0, width: 10, height: 10 })).toThrow('positive');
    expect(() => assertDiagramViewport({ x: 0, y: 0, zoom: 1, width: -1, height: 10 })).toThrow('negative');
  });

  it('pans in screen units without mutating the supplied state', () => {
    const viewport = createDiagramViewport(800, 600);
    expect(panDiagramViewport(viewport, { x: 12, y: -8 })).toMatchObject({ x: 12, y: -8 });
    expect(viewport).toMatchObject({ x: 0, y: 0 });
    expect(() => panDiagramViewport(viewport, { x: Infinity, y: 0 })).toThrow(RangeError);
  });

  it('zooms around a fixed screen anchor and clamps to limits', () => {
    const start = { ...createDiagramViewport(800, 600), x: 20, y: 30 };
    const anchor = { x: 260, y: 190 };
    const point = diagramScreenToModel(start, anchor);
    const zoomed = zoomDiagramViewportAt(start, 2, anchor);
    expect(diagramModelToScreen(zoomed, point)).toEqual(anchor);
    expect(zoomDiagramViewportAt(start, 8, anchor, { maxZoom: 3 }).zoom).toBe(3);
    expect(zoomDiagramViewportAt(start, 0.001, anchor, { minZoom: 0.2 }).zoom).toBe(0.2);
    expect(() => zoomDiagramViewportAt(start, 2, anchor, { minZoom: 4, maxZoom: 3 })).toThrow(RangeError);
  });

  it('fits bounds with padding and rejects invalid bounds', () => {
    const viewport = createDiagramViewport(800, 600);
    const fitted = fitDiagramViewportToRect(viewport, { x: 100, y: 50, width: 400, height: 200 }, { padding: 20 });
    expect(fitted.zoom).toBe(1.9);
    expect(diagramModelToScreen(fitted, { x: 100, y: 50 }).x).toBeCloseTo(20);
    expect(diagramModelToScreen(fitted, { x: 500, y: 250 }).y).toBeCloseTo(490);
    expect(fitDiagramViewportToRect(viewport, { x: 0, y: 0, width: 0, height: 0 }).zoom).toBe(100);
    expect(() => fitDiagramViewportToRect(viewport, { x: 0, y: 0, width: -1, height: 2 })).toThrow(RangeError);
    expect(() => fitDiagramViewportToRect(viewport, { x: 0, y: 0, width: 2, height: 2 }, { padding: 400 })).toThrow(RangeError);
  });

  it('fits the union of a selection and keeps an empty selection unchanged', () => {
    const viewport = createDiagramViewport(800, 600);
    const bounds = fitDiagramViewportToSelection(viewport, [
      { x: 100, y: 100, width: 20, height: 30 },
      { x: 200, y: 150, width: 40, height: 10 },
    ]);
    expect(diagramModelToScreen(bounds, { x: 170, y: 130 })).toMatchObject({ x: 400, y: 300 });
    expect(fitDiagramViewportToSelection(viewport, [])).toEqual(viewport);
  });

  it('preserves the model-space centre through resizing', () => {
    const viewport = { ...createDiagramViewport(800, 600, 2), x: -100, y: 40 };
    const center = diagramScreenToModel(viewport, { x: 400, y: 300 });
    const resized = resizeDiagramViewport(viewport, 1200, 900);
    expect(diagramScreenToModel(resized, { x: 600, y: 450 })).toEqual(center);
    expect(() => resizeDiagramViewport(viewport, -1, 900)).toThrow(RangeError);
  });

  it('converts coordinates in both directions and reports the visible rectangle', () => {
    const viewport = { ...createDiagramViewport(800, 600, 2), x: -20, y: 10 };
    const screen = diagramModelToScreen(viewport, { x: 50, y: 40 });
    expect(diagramScreenToModel(viewport, screen)).toEqual({ x: 50, y: 40 });
    expect(getDiagramVisibleRect(viewport)).toEqual({ x: 10, y: -5, width: 400, height: 300 });
  });

  it('calculates content bounds and constrains panning with slack', () => {
    expect(getDiagramContentBounds([])).toBeNull();
    const bounds = getDiagramContentBounds([
      { x: -20, y: 10, width: 40, height: 30 },
      { x: 100, y: -10, width: 20, height: 50 },
    ]);
    expect(bounds).toEqual({ x: -20, y: -10, width: 140, height: 50 });
    const viewport = { ...createDiagramViewport(100, 80), x: 400, y: 300 };
    const constrained = constrainDiagramViewport(viewport, bounds!, 10);
    const visible = getDiagramVisibleRect(constrained);
    expect(visible.x).toBeGreaterThanOrEqual(-30);
    expect(visible.y).toBeCloseTo(-25);
    expect(visible.x + visible.width).toBeLessThanOrEqual(130);
    expect(() => constrainDiagramViewport(viewport, bounds!, -1)).toThrow(RangeError);
  });

  it('ensures rectangles are visible with minimal movement and culls offscreen nodes', () => {
    const viewport = { ...createDiagramViewport(200, 100), x: -20, y: -15 };
    expect(ensureDiagramRectVisible(viewport, { x: 30, y: 25, width: 20, height: 10 }, 8)).toEqual(viewport);
    const moved = ensureDiagramRectVisible(viewport, { x: 190, y: 25, width: 30, height: 20 }, 8);
    expect((190 * moved.zoom + moved.x) + 30 * moved.zoom).toBe(192);
    expect(ensureDiagramRectVisible(viewport, { x: 0, y: 0, width: 20, height: 20 }, 8).x).toBe(8);
    const nodes = [
      { id: 'visible', x: 10, y: 10, width: 20, height: 20 },
      { id: 'outside', x: 500, y: 500, width: 20, height: 20 },
    ];
    expect(getDiagramVisibleNodes(nodes, createDiagramViewport(100, 100)).map((node) => node.id)).toEqual(['visible']);
    expect(getDiagramVisibleNodes(nodes, createDiagramViewport(100, 100), 450)).toHaveLength(2);
    expect(() => getDiagramVisibleNodes(nodes, createDiagramViewport(100, 100), -1)).toThrow(RangeError);
  });

  it('calculates proportional edge pan and validates its configuration', () => {
    expect(calculateDiagramEdgePan({ x: 0, y: 50 }, { width: 200, height: 100 }, 20, 8)).toEqual({ x: -8, y: 0 });
    expect(calculateDiagramEdgePan({ x: 190, y: 95 }, { width: 200, height: 100 }, 20, 8)).toEqual({ x: 4, y: 6 });
    expect(() => calculateDiagramEdgePan({ x: 0, y: 0 }, { width: 100, height: 100 }, 0, 4)).toThrow(RangeError);
  });
});
