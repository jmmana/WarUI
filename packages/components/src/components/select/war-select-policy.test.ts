import { describe, expect, it } from 'vitest';
import {
  selectBulkAll,
  selectBulkCount,
  selectBulkHas,
  selectBulkToggle,
  selectCanCommitToken,
  selectCollisionArea,
  selectCreateWithRollback,
  selectCreationAnnouncement,
  selectGroupTags,
  selectInlineCompletion,
  selectInlineListbox,
  selectKeepActive,
  selectLazyIndex,
  selectMemoRender,
  selectModeSwitchWarning,
  selectNestGroups,
  selectNeedsNextPage,
  selectOverlayStack,
  selectPortalTarget,
  selectPositionCoordinates,
  selectRenderLabel,
  selectShortcutReference,
  selectShouldCommit,
  selectSlotParity,
  selectSplitTokens,
  selectToggleReconciler,
  selectTouchIntent,
  selectVirtualRows,
  selectFilterKeys,
  selectSearchKeys,
} from './select-policy.js';

describe('WarSelect policy helpers', () => {
  it('warns on mode switches', () => {
    expect(selectModeSwitchWarning(undefined, 'a')).toBe(
      'uncontrolled-to-controlled',
    );
    expect(selectModeSwitchWarning('a', undefined)).toBe(
      'controlled-to-uncontrolled',
    );
    expect(selectModeSwitchWarning('a', 'b')).toBeUndefined();
  });

  it('selects all but a few without listing items', () => {
    let state = selectBulkAll();
    for (const id of ['1', '2', '3']) state = selectBulkToggle(state, id);
    expect(selectBulkCount(state, 80000)).toBe(79997);
    expect(selectBulkHas(state, '2')).toBe(false);
    expect(selectBulkHas(state, '9')).toBe(true);
  });

  it('groups tags and builds indexes lazily', () => {
    const items = [
      { label: 'Apple', group: 'Color' },
      { label: 'Pear', group: 'Color' },
      { label: 'S', group: 'Size' },
    ];
    expect(selectGroupTags(items, 'collapsed')).toEqual([
      'Color: 2',
      'Size: 1',
    ]);
    expect(selectGroupTags(items, 'caption')[0]).toBe('Color: Apple, Pear');
    const lazy = selectLazyIndex(
      Array.from({ length: 5000 }, (_, i) => i),
      String,
      1000,
    );
    expect(lazy.built).toBe(0);
    expect(lazy.find('1500')).toBe(1500);
    expect(lazy.built).toBe(2000);
  });

  it('filters precomputed keys and nests groups', () => {
    const keys = selectSearchKeys(['Árbol', 'Bota']);
    expect(selectFilterKeys(keys, 'arb')).toEqual([0]);
    const tree = selectNestGroups(
      [
        { r: 'EU', c: 'Paris' },
        { r: 'EU', c: 'Rome' },
        { r: 'US', c: 'Austin' },
      ],
      [(x) => x.r, (x) => x.c],
    );
    expect(tree.map((n) => n.group)).toEqual(['EU', 'US']);
    expect(tree[0]?.children).toHaveLength(2);
  });

  it('rolls back a failed creation and retries', async () => {
    let attempts = 0;
    const create = (t: string) => {
      attempts += 1;
      if (attempts === 1) return Promise.reject(new Error('network'));
      return Promise.resolve(t);
    };
    const seen: string[][] = [];
    const first = await selectCreateWithRollback(
      'tag',
      create,
      'optimistic',
      (s) => seen.push(s.selected),
    );
    expect(first.status).toBe('failed');
    expect(seen[0]).toEqual(['tag']);
    expect(first.selected).toEqual([]);
    const second = await first.retry();
    expect(second.selected).toEqual(['tag']);
  });

  it('applies commit policy, completion and announcements', () => {
    expect(selectShouldCommit('blur', 'blur')).toBe(true);
    expect(selectShouldCommit('enter', 'blur')).toBe(false);
    expect(selectInlineCompletion('San F', ['San Francisco'])).toEqual({
      text: 'San Francisco',
      selectionStart: 5,
      selectionEnd: 13,
    });
    expect(selectCreationAnnouncement('duplicate', 'x')).toBe(
      'x is already selected',
    );
    expect(
      selectCreationAnnouncement('created', 'x', {
        created: 'Añadido {value}',
      }),
    ).toBe('Añadido x');
    expect(selectCanCommitToken({ key: 'Enter', isComposing: true })).toBe(
      false,
    );
    expect(selectCanCommitToken({ key: 'Enter', keyCode: 229 })).toBe(false);
    expect(selectCanCommitToken({ key: 'Enter' })).toBe(true);
    expect(selectSplitTokens('a,b,c', [','])).toEqual({
      tokens: ['a', 'b'],
      rest: 'c',
    });
    expect(selectSplitTokens('に,ほ', [','], true).tokens).toEqual([]);
  });

  it('renders text unless html is opted in', () => {
    expect(selectRenderLabel('<img onerror=x>').value).toBe(
      '&lt;img onerror=x&gt;',
    );
    expect(
      selectRenderLabel('<b>x</b>', {
        html: true,
        sanitize: (h) => h.replace(/<(?!\/?b)[^>]*>/g, ''),
      }),
    ).toEqual({ kind: 'html', value: '<b>x</b>' });
    expect(selectRenderLabel('<b>x</b>', { html: true }).kind).toBe('text');
  });

  it('virtualises rows, memoises and compares slot output', () => {
    const rows = selectVirtualRows({
      count: 20000,
      rowHeight: 40,
      scrollTop: 4000,
      viewport: 400,
    });
    expect(rows[0]?.key).toBe('row-97');
    expect(rows.length).toBeLessThan(25);
    let calls = 0;
    const memo = selectMemoRender((k) => ((calls += 1), k));
    memo('a');
    memo('a');
    expect(calls).toBe(1);
    expect(
      selectSlotParity({ react: '<i>1</i>', vue: '<i>1</i>', ng: '<b>1</b>' }),
    ).toEqual({ identical: false, differing: ['ng'] });
  });

  it('resolves overlay geometry', () => {
    const doc = document;
    expect(selectPortalTarget('inline', doc).kind).toBe('inline');
    expect(selectPortalTarget('#missing', doc)).toEqual({
      kind: 'element',
      element: doc.body,
    });
    const viewport = { top: 0, left: 0, bottom: 800, right: 1000 };
    expect(
      selectCollisionArea(viewport, {
        top: 100,
        left: 50,
        bottom: 500,
        right: 900,
      }),
    ).toEqual({ top: 100, left: 50, bottom: 500, right: 900 });
    const anchor = { top: 200, bottom: 230, left: 120, right: 300 };
    expect(
      selectPositionCoordinates('fixed', anchor, { top: 100, left: 20 }),
    ).toEqual({ position: 'fixed', top: 230, left: 120 });
    expect(
      selectPositionCoordinates('absolute', anchor, {
        top: 100,
        left: 20,
        scrollTop: 10,
      }),
    ).toEqual({ position: 'absolute', top: 140, left: 100 });
    expect(selectInlineListbox('inline')).toEqual({
      open: true,
      popup: false,
      positioned: false,
    });
  });

  it('dismisses only the topmost layer and settles rapid toggles', () => {
    const closed: string[] = [];
    const stack = selectOverlayStack();
    stack.push('dialog', () => closed.push('dialog'));
    stack.push('panel', () => closed.push('panel'));
    expect(stack.dismiss()).toBe('panel');
    expect(closed).toEqual(['panel']);
    expect(stack.top).toBe('dialog');
    const toggle = selectToggleReconciler();
    for (const open of [true, false, true, false, true]) toggle.request(open);
    expect(toggle.settle()).toBe(true);
    expect(toggle.events).toEqual(['open']);
    expect(selectTouchIntent({ x: 0, y: 0 }, { x: 2, y: 40 })).toBe('scroll');
    expect(selectTouchIntent({ x: 0, y: 0 }, { x: 2, y: 3 })).toBe('tap');
  });

  it('pages and lists shortcuts', () => {
    expect(selectNeedsNextPage(8, 10)).toBe(true);
    expect(selectNeedsNextPage(2, 10)).toBe(false);
    expect(selectKeepActive(['a', 'b'], 1, ['x', 'a', 'b', 'c'])).toBe(2);
    expect(
      selectShortcutReference(
        { 'Shift+Arrow': 'Select range' },
        { '?': 'Help' },
      ),
    ).toHaveLength(2);
  });
});
