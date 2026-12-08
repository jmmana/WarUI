import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  $,
  announced,
  create,
  events,
  labels,
  message,
  press,
  settle,
  type,
} from './select-test-kit.js';
import type { WarSelect, WarSelectChangeDetail } from './war-select.js';

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

const plain = ['A', 'B', 'C', 'D'];
const multi = async (props: Record<string, unknown> = {}) => {
  const el = await create({ multiple: true, options: plain, ...props });
  el.show();
  await settle(el);
  return el;
};
const click = async (el: WarSelect, part: string) => {
  $(el, part).click();
  await settle(el);
};
const button = (el: WarSelect, part: string) => $<HTMLButtonElement>(el, part);

describe('WarSelect panel areas and bulk actions', () => {
  it('SELE-A22-F01 reads header text with the list and can hide it', async () => {
    const el = await create();
    el.innerHTML = '<span slot="header">Pick wisely</span>';
    el.show();
    await settle(el);
    el.requestUpdate();
    await settle(el);
    expect($(el, 'listbox').getAttribute('aria-description')).toBe(
      'Pick wisely',
    );
    el.hidePanelHeader = true;
    await settle(el);
    expect($(el, 'panel-header').hidden).toBe(true);
  });

  it('SELE-A22-F02 tabs into footer controls and escapes from them', async () => {
    const el = await create();
    el.innerHTML = '<a href="#x" slot="footer">Manage</a>';
    el.show();
    await settle(el);
    await press(el, 'Tab');
    expect(document.activeElement).toBe(el.querySelector('a'));
    expect(el.open).toBe(true);
  });

  it('SELE-A22-F03 adds everything in one change from a button', async () => {
    const el = await multi({ selectAll: true, selectAllControl: 'button' });
    const changes = events<WarSelectChangeDetail>(el, 'war-change');
    await click(el, 'select-all');
    expect(changes).toHaveLength(1);
    expect(changes[0]!.action).toBe('selectAll');
    expect(el.value).toEqual(plain);
    expect(button(el, 'select-all').disabled).toBe(true);
  });

  it('SELE-A22-F04 and F09 clears all but locked values', async () => {
    const el = await multi({
      showClearAll: true,
      options: [{ value: 'a', label: 'A', locked: true }, 'b', 'c'],
      value: ['a', 'b', 'c'],
    });
    const changes = events(el, 'war-change');
    await click(el, 'clear-all');
    expect(el.value).toEqual(['a']);
    expect(changes).toHaveLength(1);
    expect(button(el, 'clear-all').disabled).toBe(true);
  });

  it('SELE-A22-F05 counts against every option', async () => {
    const el = await multi({
      showSelectedCount: true,
      selectedCountFormat: 'of',
      value: ['A'],
      searchable: true,
    });
    await type(el, 'B');
    expect($(el, 'count').textContent).toBe('1 of 4 selected');
    el.selectedCountFormat = (c) => `${c.selected}/${c.selectable}`;
    await settle(el);
    expect($(el, 'count').textContent).toBe('1/4');
  });

  it('SELE-A22-F07 names the scope of select-all', async () => {
    const el = await multi({
      selectAll: true,
      searchable: true,
      options: ['north a', 'north b', 'south'],
      value: ['south'],
    });
    await type(el, 'north');
    expect($(el, 'select-all').textContent).toContain('Select 2 results');
    await click(el, 'select-all');
    expect(el.value).toEqual(['south', 'north a', 'north b']);
    el.selectAllScope = 'all';
    await settle(el);
    expect($(el, 'select-all').textContent).toContain('Select all 3');
  });

  it('SELE-A22-F10 stops at the limit and says why', async () => {
    const el = await multi({ selectAll: true, maxSelected: 2 });
    const limits = events(el, 'war-limit-reached');
    await click(el, 'select-all');
    expect(el.value).toEqual(['A', 'B']);
    expect(limits).toHaveLength(1);
    el.value = ['A'];
    el.selectAllOverflow = 'disable';
    await settle(el);
    expect(button(el, 'select-all').disabled).toBe(true);
    expect(button(el, 'select-all').title).toContain('2');
  });

  it('SELE-A22-F11 and F12 lists the selected, combined with search', async () => {
    const el = await multi({
      showSelectedOnly: true,
      searchable: true,
      value: ['A', 'C'],
    });
    await click(el, 'selected-only');
    expect(labels(el)).toHaveLength(2);
    await click(el, 'option');
    expect(el.value).toEqual(['C']);
    expect(labels(el)).toHaveLength(2);
    await type(el, 'B');
    expect(message(el)).toBe('No selected options match "B"');
    await click(el, 'selected-only');
    expect(labels(el)).toHaveLength(1);
    el.hide();
    await settle(el);
    expect(el.selectedOnly).toBe(false);
  });

  it('SELE-A22-F13 and F14 applies pending changes', async () => {
    const el = await multi({
      confirmSelection: true,
      disableApplyWhenPristine: true,
      showPendingChanges: true,
    });
    const changes = events(el, 'war-change');
    const applied = events(el, 'war-apply');
    expect(button(el, 'apply').disabled).toBe(true);
    await press(el, 'Enter');
    expect(changes).toHaveLength(0);
    expect(el.pendingChangeCount).toBe(1);
    expect($(el, 'pending-count').textContent).toContain('1');
    await click(el, 'apply');
    expect(changes).toHaveLength(1);
    expect(applied).toHaveLength(1);
  });

  it('SELE-A22-F15 discards, applies or keeps on dismiss', async () => {
    const el = await multi({ confirmSelection: true });
    await press(el, 'Enter');
    el.hide('outside');
    await settle(el);
    expect(el.value).toEqual([]);
    el.pendingDismiss = 'keep';
    el.show();
    await settle(el);
    await press(el, 'Enter', 'Escape');
    expect(el.value).toEqual([]);
    expect($(el, 'pending-mark')).not.toBeNull();
    el.show();
    await settle(el);
    expect(el.pendingChangeCount).toBe(1);
    el.pendingDismiss = 'apply';
    el.hide('outside');
    await settle(el);
    expect(el.value).toEqual(['A']);
  });

  it('SELE-A22-F16 remaps and disables shortcuts', async () => {
    const el = await multi({ actionShortcuts: { selectAll: 'mod+j' } });
    const key = async (k: string) => {
      $(el, 'trigger').dispatchEvent(
        new KeyboardEvent('keydown', { key: k, ctrlKey: true, bubbles: true }),
      );
      await settle(el);
    };
    await key('a');
    expect(el.value).toEqual([]);
    await key('j');
    expect(el.value).toEqual(plain);
    await key('Backspace');
    expect(el.value).toEqual([]);
    el.disableShortcuts = true;
    await key('j');
    expect(el.value).toEqual([]);
  });

  it('SELE-A22-F17 and F18 runs command rows without selecting them', async () => {
    const run = vi.fn((c: { query: string }) => c.query);
    const el = await multi({
      searchable: true,
      selectAll: true,
      actionItems: [
        {
          id: 'add',
          label: (q: string) => `Add "${q}"`,
          visible: (q: string, m: { exact: boolean }) => Boolean(q) && !m.exact,
          handler: run,
          keepOpen: true,
        },
      ],
    });
    expect(labels(el)).toHaveLength(4);
    await type(el, 'zed');
    expect(labels(el)).toEqual(['Add "zed"']);
    await press(el, 'Enter');
    expect(run).toHaveBeenCalledOnce();
    expect(el.value).toEqual(['zed']);
    await click(el, 'select-all');
    expect(el.value).toEqual(['zed', ...plain]);
  });

  it('SELE-A22-F20 selects and clears a group by method', async () => {
    const el = await multi({
      groupSelect: true,
      options: [{ label: 'G', options: ['a', 'b'] }, 'c'],
    });
    const seen = events(el, 'war-group-select-all');
    el.selectGroup('G');
    expect(el.value).toEqual(['a', 'b']);
    el.clearGroup('G');
    expect(el.value).toEqual([]);
    expect(seen).toHaveLength(2);
  });

  it('SELE-A22-F21 gives custom areas a live context', async () => {
    const el = await multi({
      renderPanelFooter: (c: { counts: { selected: number } }) =>
        `chosen ${c.counts.selected}`,
    });
    expect($(el, 'panel-footer').textContent).toContain('chosen 0');
    el.getPanelContext().selectAll();
    await settle(el);
    expect($(el, 'panel-footer').textContent).toContain('chosen 4');
  });

  it('SELE-A22-F22 lets listeners veto bulk actions', async () => {
    const el = await multi({ selectAll: true, showClearAll: true });
    el.addEventListener('war-before-select-all', (e) => e.preventDefault(), {
      once: true,
    });
    await click(el, 'select-all');
    expect(el.value).toEqual([]);
    el.value = ['A'];
    await settle(el);
    el.addEventListener('war-before-clear-all', (e) =>
      (
        e as CustomEvent<{ waitUntil(p: Promise<boolean>): void }>
      ).detail.waitUntil(Promise.resolve(false)),
    );
    await click(el, 'clear-all');
    await settle(el);
    expect(el.value).toEqual(['A']);
  });

  it('SELE-A22-F24 pluralises and formats counts', async () => {
    const el = await multi({
      showSelectedCount: true,
      locale: 'pl',
      messages: { summary: { one: '{count} wybrany', few: '{count} wybrane' } },
      value: ['A', 'B'],
    });
    expect($(el, 'count').textContent).toBe('2 wybrane');
    expect(announced(el)).toBeDefined();
  });
});
