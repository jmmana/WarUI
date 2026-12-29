import { describe, expect, it } from 'vitest';
import {
  dashboardAnnounceDrag,
  dashboardApplyBounds,
  dashboardAutoScrollSpeed,
  dashboardCanStartDrag,
  dashboardCreateDragController,
  dashboardCreateDragEvents,
  dashboardCreateDragSession,
  dashboardCreateHoldTracker,
  dashboardCreateSpatialIndex,
  dashboardDragKeyAction,
  dashboardDragThresholdPassed,
  dashboardDropAnimation,
  dashboardKeyboardMove,
  dashboardLockAxis,
  dashboardSnapValue,
  dashboardValidateDrop,
} from './drag-policy.js';

describe('drag-policy', () => {
  it('blocks cancel zones and requires handle', () => {
    const panel = {};
    const btn = { closest: (s: string) => (s.includes('button') ? {} : null) };
    expect(dashboardCanStartDrag(btn, panel)).toBe(false);
    const body = { closest: (s: string) => (s === '.h' ? null : null) };
    expect(dashboardCanStartDrag(body, panel, { handle: '.h' })).toBe(false);
    const head = { closest: (s: string) => (s === '.h' ? {} : null) };
    expect(dashboardCanStartDrag(head, panel, { handle: '.h' })).toBe(true);
  });
  it('snaps, thresholds, axis, bounds', () => {
    expect(dashboardSnapValue(1.3, 0.5)).toBe(1.5);
    expect(dashboardDragThresholdPassed(2, 2, 4)).toBe(false);
    expect(dashboardLockAxis(5, 9, 'x').dy).toBe(0);
    expect(dashboardLockAxis(5, 9, 'auto', 1, 8).axis).toBe('y');
    const t = { x: 5, y: 9, w: 3, h: 2 };
    expect(dashboardApplyBounds(t, { columns: 6, maxRows: 8 })).toEqual({ x: 3, y: 6, w: 3, h: 2 });
    expect(dashboardApplyBounds(t, { columns: 6 }, 'reject')).toBeNull();
  });
  it('hold tracker aborts on movement', () => {
    const h = dashboardCreateHoldTracker(300, 8);
    expect(h.advance(200).status).toBe('waiting');
    expect(h.advance(100).status).toBe('active');
    const a = dashboardCreateHoldTracker(300, 8);
    expect(a.advance(50, 20, 0).status).toBe('aborted');
  });
  it('events veto, keys, validation, animation, scroll', () => {
    const ev = dashboardCreateDragEvents();
    ev.on('beforeDragStart', () => false);
    expect(ev.emit('beforeDragStart', { id: 'a' })).toBe(false);
    expect(ev.emit('dragStart', { id: 'a' })).toBe(true);
    expect(dashboardDragKeyAction('Escape', true)).toBe('cancel');
    expect(dashboardDragKeyAction('Enter', false)).toBe('grab');
    expect(dashboardValidateDrop(() => false, 1).revert).toBe(true);
    expect(dashboardDropAnimation(true).animate).toBe(false);
    expect(dashboardAutoScrollSpeed(10, 0, 500)).toBeLessThan(0);
    expect(dashboardAutoScrollSpeed(250, 0, 500)).toBe(0);
  });
  it('keyboard rtl, announce, session, controller, index', () => {
    expect(dashboardKeyboardMove({ x: 2, y: 2 }, 'ArrowLeft', 1, true)).toEqual({ x: 3, y: 2 });
    expect(dashboardAnnounceDrag('drop', { title: 'A', row: 1, col: 2 })).toContain('row 1');
    const s = dashboardCreateDragSession();
    expect(s.begin(1)).toBe(true);
    expect(s.begin(2)).toBe(false);
    expect(s.end('blur')).toEqual({ commit: false });
    const done: string[] = [];
    const c = dashboardCreateDragController(() => ({ x: 0, y: 0 }), (id) => done.push(id));
    expect(c.start('a')).toBe(true);
    c.move({ x: 2, y: 1 });
    expect(c.drop()).toBe(true);
    expect(done).toEqual(['a']);
    const idx = dashboardCreateSpatialIndex([{ id: 'a', x: 0, y: 0, w: 2, h: 2 }, { id: 'b', x: 20, y: 20, w: 2, h: 2 }]);
    expect(idx.query({ x: 1, y: 1, w: 2, h: 2 })).toEqual(['a']);
  });
});

describe('dashboard drag cancel zones: editable text', () => {
  it.each(['', 'plaintext-only', 'true'])(
    'never drags from contenteditable="%s"',
    (value) => {
      const panel = document.createElement('div');
      panel.innerHTML = `<p contenteditable="${value}"><b>name</b></p>`;
      expect(dashboardCanStartDrag(panel.querySelector('b')!, panel)).toBe(false);
    },
  );

  it('drags from text marked as not editable', () => {
    const panel = document.createElement('div');
    panel.innerHTML = '<p contenteditable="false">name</p>';
    expect(dashboardCanStartDrag(panel.querySelector('p')!, panel)).toBe(true);
  });
});
