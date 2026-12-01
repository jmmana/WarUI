import { describe, expect, it } from 'vitest';
import {
  actionName,
  activateAction,
  bodyHeight,
  bodyPaddingScale,
  bodyStyle,
  footerJustify,
  isBodyFocusable,
  menuKey,
  resolveActions,
  resolveFooter,
  type PanelAction,
} from './panel-demo.js';

const four: PanelAction[] = [
  { id: 'refresh', label: 'Refresh', icon: 'R' },
  { id: 'settings', label: 'Settings', icon: 'S' },
  { id: 'export', label: 'Export', icon: 'E' },
  { id: 'share', label: 'Share', icon: 'H' },
];
const ids = (list: PanelAction[]) => list.map((a) => a.id);

describe('resolveActions (F07)', () => {
  it('splits visible actions at overflowAfter', () => {
    const r = resolveActions(four, 2);
    expect(ids(r.inline)).toEqual(['refresh', 'settings']);
    expect(ids(r.overflow)).toEqual(['export', 'share']);
  });

  it('puts everything in the menu at 0 and nothing at 4 or undefined', () => {
    expect(resolveActions(four, 0).inline).toEqual([]);
    expect(resolveActions(four, 0).overflow).toHaveLength(4);
    expect(resolveActions(four, 4).overflow).toEqual([]);
    expect(resolveActions(four).overflow).toEqual([]);
    expect(resolveActions(four, -3).inline).toEqual([]);
  });

  it('counts only visible actions toward overflowAfter', () => {
    const r = resolveActions(
      four.map((a) => (a.id === 'settings' ? { ...a, hidden: true } : a)),
      2,
    );
    expect(ids(r.inline)).toEqual(['refresh', 'export']);
    expect(ids(r.overflow)).toEqual(['share']);
  });

  it('keeps disabled actions visible', () => {
    const r = resolveActions([{ id: 'a', label: 'A', disabled: true }], 1);
    expect(ids(r.inline)).toEqual(['a']);
  });

  it('warns on duplicate ids and keeps the first', () => {
    const r = resolveActions([
      { id: 'a', label: 'First' },
      { id: 'a', label: 'Second' },
    ]);
    expect(r.inline.map((a) => a.label)).toEqual(['First']);
    expect(r.warnings).toHaveLength(1);
  });

  it('reports a missing label as an error and falls back to the icon', () => {
    const action = { id: 'a', icon: 'Gear' };
    expect(resolveActions([action]).errors).toHaveLength(1);
    expect(actionName(action)).toBe('Gear');
    expect(actionName({ id: 'b', label: ' Name ' })).toBe('Name');
  });

  it('returns no actions when none are visible', () => {
    const r = resolveActions([{ id: 'a', label: 'A', hidden: true }], 1);
    expect(r.inline).toEqual([]);
    expect(r.overflow).toEqual([]);
  });
});

describe('activateAction (F07)', () => {
  const event = new Event('click');

  it('returns the panelAction payload', () => {
    expect(activateAction('p1', four, 'refresh', event)).toEqual({
      panelId: 'p1',
      actionId: 'refresh',
      originalEvent: event,
    });
  });

  it('emits nothing for disabled, hidden or unknown actions', () => {
    const actions: PanelAction[] = [
      { id: 'd', label: 'D', disabled: true },
      { id: 'h', label: 'H', hidden: true },
    ];
    expect(activateAction('p1', actions, 'd', event)).toBeUndefined();
    expect(activateAction('p1', actions, 'h', event)).toBeUndefined();
    expect(activateAction('p1', actions, 'x', event)).toBeUndefined();
  });

  it('uses the first action when ids are duplicated', () => {
    const actions: PanelAction[] = [
      { id: 'a', label: 'A', disabled: true },
      { id: 'a', label: 'A2' },
    ];
    expect(activateAction('p1', actions, 'a', event)).toBeUndefined();
  });
});

describe('menuKey (F07)', () => {
  it('moves with wrap-around', () => {
    expect(menuKey('ArrowDown', 0, 3)).toEqual({ type: 'focus', index: 1 });
    expect(menuKey('ArrowDown', 2, 3)).toEqual({ type: 'focus', index: 0 });
    expect(menuKey('ArrowUp', 0, 3)).toEqual({ type: 'focus', index: 2 });
    expect(menuKey('ArrowUp', -1, 3)).toEqual({ type: 'focus', index: 2 });
  });

  it('supports Home, End and Escape', () => {
    expect(menuKey('Home', 2, 3)).toEqual({ type: 'focus', index: 0 });
    expect(menuKey('End', 0, 3)).toEqual({ type: 'focus', index: 2 });
    expect(menuKey('Escape', 1, 3)).toEqual({ type: 'close' });
    expect(menuKey('Escape', 0, 0)).toEqual({ type: 'close' });
  });

  it('ignores other keys and empty menus', () => {
    expect(menuKey('a', 0, 3)).toBeUndefined();
    expect(menuKey('ArrowDown', 0, 0)).toBeUndefined();
  });
});

describe('body (F08)', () => {
  it('builds overflow and padding styles', () => {
    expect(bodyStyle('scroll', 'none')).toBe('overflow:scroll;padding:0;');
    expect(bodyStyle('hidden', 'lg')).toBe(
      `overflow:hidden;padding:${bodyPaddingScale.lg};`,
    );
  });

  it('is focusable only when scrollable, overflowing and without focusable children', () => {
    expect(isBodyFocusable('auto', true, false)).toBe(true);
    expect(isBodyFocusable('scroll', true, false)).toBe(true);
    expect(isBodyFocusable('auto', false, false)).toBe(false);
    expect(isBodyFocusable('auto', true, true)).toBe(false);
    expect(isBodyFocusable('hidden', true, false)).toBe(false);
  });

  it('keeps header and footer fixed and never returns a negative body height', () => {
    expect(bodyHeight(200, 40, 30)).toBe(130);
    expect(bodyHeight(200, 40, 0)).toBe(160);
    expect(bodyHeight(50, 40, 30)).toBe(0);
  });
});

describe('footer (F09)', () => {
  it('renders nothing when neither text nor slot is present', () => {
    expect(resolveFooter({})).toBeUndefined();
    expect(resolveFooter({ footerText: '' })).toBeUndefined();
    expect(resolveFooter({ footerText: '   ' })).toBeUndefined();
  });

  it('renders text', () => {
    expect(resolveFooter({ footerText: 'Updated' })).toEqual({
      kind: 'text',
      text: 'Updated',
    });
  });

  it('prefers the slot over footerText', () => {
    expect(
      resolveFooter({ footerText: 'Updated', hasFooterSlot: true }),
    ).toEqual({ kind: 'slot' });
  });

  it('hides the footer when showFooter is false', () => {
    expect(
      resolveFooter({
        showFooter: false,
        footerText: 'Updated',
        hasFooterSlot: true,
      }),
    ).toBeUndefined();
  });

  it('maps alignment to justify-content', () => {
    expect(footerJustify('start')).toBe('flex-start');
    expect(footerJustify('end')).toBe('flex-end');
    expect(footerJustify('center')).toBe('center');
    expect(footerJustify('space-between')).toBe('space-between');
  });

  it('gives the body the height the footer leaves', () => {
    expect(bodyHeight(200, 40, 0)).toBeGreaterThan(bodyHeight(200, 40, 30));
  });
});