import { describe, expect, it } from 'vitest';
import {
  GridOverlayController,
  gridSlotContent,
  gridVisibleOverlay,
} from './named-slots-overlay.js';

describe('slots and overlay', () => {
  it('one overlay at a time', () => {
    expect(gridVisibleOverlay({ rows: 0 })).toBe('empty');
    expect(gridVisibleOverlay({ rows: 0, loading: true })).toBe('loading');
    expect(gridVisibleOverlay({ rows: 0, loading: true, error: true })).toBe(
      'error',
    );
    expect(gridVisibleOverlay({ rows: 3 })).toBe('none');
  });
  it('fallback content', () => {
    expect(gridSlotContent('empty', {})).toBe('No rows to show');
    expect(gridSlotContent('empty', { empty: 'Add a row' })).toBe('Add a row');
  });
  it('showOverlay forces', () => {
    const c = new GridOverlayController();
    c.showOverlay('loading');
    expect(c.current({ rows: 5 })).toBe('loading');
  });
});
