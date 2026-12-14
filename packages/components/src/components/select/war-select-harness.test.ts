import { describe, expect, it } from 'vitest';
import {
  SelectPageObject,
  selectAssertAria,
  selectAudit,
  selectBudget,
  selectCreateScheduler,
  selectDebounced,
  selectDomDriver,
  selectFixtures,
  selectFlakinessCheck,
  selectInventorySummary,
  selectKeyMatrix,
  selectOptionTestId,
  selectRecordEvents,
  selectRunKeyMatrix,
  selectScrollToOption,
  selectSeededIds,
  selectSerialize,
  selectTemplateConformance,
  selectTestConfig,
  selectTestId,
  selectVisualGallery,
  selectWaitFor,
} from './select-harness.js';

const mount = (portal: boolean) => {
  document.body.innerHTML = `<div id="root"><button role="combobox" aria-expanded="false" aria-controls="lb"></button><span data-testid="x-chip">Ana<b data-testid="x-chip-remove"></b></span></div>`;
  const list = document.createElement('ul');
  list.id = 'lb';
  list.innerHTML =
    '<li role="option" data-value="a" aria-selected="false">Alpha</li><li role="option" data-value="b" aria-selected="false">Beta</li>';
  (portal
    ? document.body
    : (document.getElementById('root') as HTMLElement)
  ).append(list);
  const trigger = document.querySelector('[role=combobox]') as HTMLElement;
  trigger.addEventListener('click', () =>
    trigger.setAttribute(
      'aria-expanded',
      String(trigger.getAttribute('aria-expanded') !== 'true'),
    ),
  );
  list
    .querySelectorAll('li')
    .forEach((li) =>
      li.addEventListener('click', () =>
        li.setAttribute('aria-selected', 'true'),
      ),
    );
  return new SelectPageObject(
    selectDomDriver(document.getElementById('root') as HTMLElement),
  );
};

describe('WarSelect harness', () => {
  it('names testids and options', () => {
    expect(selectTestId('trigger')).toBe('war-select-trigger');
    expect(selectTestId('trigger', 'city')).toBe('city-trigger');
    expect(selectTestId('trigger', '', false)).toBeUndefined();
    expect(selectOptionTestId('New York', 'city')).toBe('city-option-new-york');
    expect(selectTestConfig(true)).toEqual({
      testMode: true,
      animations: false,
      synchronous: true,
    });
  });

  it('drives inline and portaled panels with the page object', () => {
    for (const portal of [false, true]) {
      const po = mount(portal);
      po.selectByLabel('Beta');
      expect(po.isOpen).toBe(true);
      expect(po.selected()).toEqual(['b']);
      po.selectByValue('a');
      expect(po.selected()).toEqual(['a', 'b']);
      expect(po.chipLabels()).toEqual(['Ana']);
      po.close();
      expect(po.isOpen).toBe(false);
    }
  });

  it('is deterministic under a virtual clock', async () => {
    const clock = selectCreateScheduler();
    const calls: string[] = [];
    const search = selectDebounced(clock, 200, (q: string) => calls.push(q));
    search('a');
    clock.advance(100);
    search('ab');
    clock.advance(199);
    expect(calls).toEqual([]);
    clock.advance(1);
    expect(calls).toEqual(['ab']);
    let ready = false;
    clock.setTimeout(() => (ready = true), 50);
    const waiting = selectWaitFor(() => ready, clock);
    await Promise.resolve();
    clock.advance(100);
    expect(await waiting).toBe(true);
    expect(selectSeededIds(5)()).toBe('war-select-6');
  });

  it('generates reproducible fixtures', () => {
    expect(selectFixtures(7, 5)).toEqual(selectFixtures(7, 5));
    expect(selectFixtures(7, 4, { groups: 2 })[1]?.group).toBe('Group 2');
    expect(
      selectFixtures(1, 200, { disabledRatio: 0.5 }).some((f) => f.disabled),
    ).toBe(true);
  });

  it('asserts aria, audits and serialises', () => {
    expect(
      selectAssertAria(
        {
          role: 'combobox',
          expanded: 'true',
          controls: 'lb',
          activedescendant: 'o1',
          options: [{ selected: 'false', disabled: null }],
        },
        true,
      ),
    ).toEqual([]);
    expect(
      selectAssertAria({ role: 'button', expanded: 'false' }, true, true),
    ).toHaveLength(4);
    mount(false);
    expect(selectAudit(document).map((v) => v.rule)).toEqual([
      'accessible-name',
    ]);
    expect(
      selectSerialize(
        '<div style="top:1px"  class="a is-open b">\n <i></i> </div>',
      ),
    ).toBe('<div class="a b"><i></i></div>');
  });

  it('records events, scrolls virtual lists and checks matrices', async () => {
    const el = document.createElement('div');
    const rec = selectRecordEvents(el, ['open', 'change']);
    el.dispatchEvent(new CustomEvent('open'));
    el.dispatchEvent(new CustomEvent('change', { detail: 'a' }));
    expect(rec.names()).toEqual(['open', 'change']);
    expect(rec.trace[1]?.detail).toBe('a');
    let first = 0;
    const list = {
      rendered: () => [`r${first}`],
      scrollToOption: (v: string) => (first = Number(v.slice(1))),
    };
    expect(selectScrollToOption(list, 'r900')).toBe(true);
    const rows = selectRunKeyMatrix(() => ({
      press: (s, k) =>
        selectKeyMatrix.find((r) => r.state === s && r.key === k)?.expect ?? '',
    }));
    expect(rows.every((r) => r.pass)).toBe(true);
    expect(selectVisualGallery()).toHaveLength(42);
    expect(
      selectTemplateConformance(() => ({
        role: 'option',
        testid: 'x',
        ariaSelected: 'false',
      })).every((c) => c.pass),
    ).toBe(true);
    expect(
      selectInventorySummary([
        { feature: 'a', tests: ['t'] },
        { feature: 'b', tests: [] },
      ]).uncovered,
    ).toEqual(['b']);
    expect(
      (
        await selectFlakinessCheck(
          (j) => Promise.resolve(j() < 2 ? 'same' : 'x'),
          5,
        )
      ).deterministic,
    ).toBe(true);
    expect(
      (await selectFlakinessCheck((j) => Promise.resolve(String(j())), 5))
        .deterministic,
    ).toBe(false);
    expect(selectBudget(() => 1, 5).pass).toBe(true);
    expect(selectBudget(() => 9, 5).pass).toBe(false);
  });
});
