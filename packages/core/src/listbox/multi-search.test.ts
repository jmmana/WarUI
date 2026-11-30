import { describe, expect, it, vi } from 'vitest';
import {
  MultiSearchController,
  OptionModel,
  SearchEngine,
  highlightSegments,
  type MultiSearchConfig,
} from './index.js';

const names = ['Apple', 'Apricot', 'Banana', 'Cherry', 'Pineapple'];

function make(
  selected: string[] = [],
  extra: Partial<MultiSearchConfig<string>> = {},
  engineConfig = {},
) {
  const model = new OptionModel<string>(names);
  const engine = new SearchEngine(model, engineConfig);
  const said: string[] = [];
  const controller = new MultiSearchController<string>({
    engine,
    isSelected: (o) => selected.includes(o.label),
    onAnnounce: (m) => said.push(m),
    ...extra,
  });
  return { controller, said, selected };
}
const labels = (c: MultiSearchController<string>) =>
  c.shown.map((h) => h.option.label);

describe('highlightSegments', () => {
  it('splits text around ranges', () => {
    expect(highlightSegments('Pineapple', [[4, 9]])).toEqual([
      { text: 'Pine', match: false },
      { text: 'apple', match: true },
    ]);
  });

  it('merges overlaps, clamps and handles no ranges', () => {
    expect(
      highlightSegments('abcdef', [
        [1, 3],
        [2, 5],
        [4, 99],
      ]),
    ).toEqual([
      { text: 'a', match: false },
      { text: 'bcdef', match: true },
    ]);
    expect(highlightSegments('abc', [])).toEqual([
      { text: 'abc', match: false },
    ]);
    expect(highlightSegments('abc', [[2, 2]])).toEqual([
      { text: 'abc', match: false },
    ]);
  });

  it('never interprets markup', () => {
    expect(highlightSegments('<b>x</b>', [[0, 3]])[0]).toEqual({
      text: '<b>',
      match: true,
    });
  });
});

describe('MultiSearchController', () => {
  it('filters and announces', () => {
    const { controller, said } = make();
    controller.setQuery('app');
    expect(labels(controller)).toEqual(['Apple', 'Pineapple']);
    expect(said.at(-1)).toBe('2 results available');
    controller.setQuery('zzz');
    expect(said.at(-1)).toBe('No results');
    expect(controller.emptyKind).toBe('none');
  });

  it('keeps, hides or pins selected options', () => {
    const keep = make(['Apple']);
    keep.controller.setQuery('ap');
    expect(labels(keep.controller)).toEqual(['Apple', 'Apricot', 'Pineapple']);
    const hide = make(['Apple'], { selectedVisibility: 'hide' });
    hide.controller.setQuery('ap');
    expect(labels(hide.controller)).toEqual(['Apricot', 'Pineapple']);
    const top = make(['Pineapple'], { selectedVisibility: 'top' });
    top.controller.setQuery('ap');
    expect(labels(top.controller)[0]).toBe('Pineapple');
  });

  it('tells "all matches already selected" from "no matches"', () => {
    const { controller } = make(['Apple', 'Pineapple'], {
      selectedVisibility: 'hide',
    });
    controller.setQuery('pple');
    expect(controller.emptyKind).toBe('allSelected');
  });

  it('reports below the minimum length', () => {
    const { controller, said } = make([], {}, { minQueryLength: 3 });
    controller.setQuery('ap');
    expect(controller.emptyKind).toBe('belowMinimum');
    expect(said).toEqual([]);
  });

  it('keeps the query after select by default, clears when configured', () => {
    const a = make();
    a.controller.setQuery('ap');
    a.controller.notify('select');
    expect(a.controller.query).toBe('ap');
    const b = make([], { keepQueryOnSelect: false });
    b.controller.setQuery('ap');
    b.controller.notify('select');
    expect(b.controller.query).toBe('');
  });

  it('resets on close and blur by default and honors custom reset events', () => {
    const onQueryChange = vi.fn();
    const a = make([], { onQueryChange });
    a.controller.setQuery('x');
    a.controller.notify('close');
    expect(a.controller.query).toBe('');
    expect(onQueryChange).toHaveBeenLastCalledWith('', 'reset');
    const b = make([], { resetOn: [] });
    b.controller.setQuery('x');
    b.controller.notify('blur');
    expect(b.controller.query).toBe('x');
  });

  it('pages results with show more', () => {
    const { controller } = make([], { pageSize: 2 });
    expect(labels(controller)).toHaveLength(2);
    expect(controller.hiddenCount).toBe(3);
    controller.showMore();
    expect(labels(controller)).toHaveLength(4);
    controller.setQuery('a');
    expect(controller.shown.length).toBeLessThanOrEqual(2);
  });

  it('select-all-filtered covers every unselected selectable match', () => {
    const { controller } = make(['Apple'], { pageSize: 1 });
    controller.setQuery('ap');
    const all = controller.selectAllFiltered((o) => o.label !== 'Apricot');
    expect(all.map((o) => o.label)).toEqual(['Pineapple']);
  });

  it('supports a custom matcher and programmatic query', () => {
    const onQueryChange = vi.fn();
    const { controller } = make([], {
      customMatch: (q, o) => (o.label.length === Number(q) ? 1 : 0),
      onQueryChange,
    });
    controller.setQuery('6', 'api');
    expect(labels(controller)).toEqual(['Banana', 'Cherry']);
    expect(onQueryChange).toHaveBeenCalledWith('6', 'api');
  });

  it('refresh reflects selection changes', () => {
    const selected: string[] = [];
    const { controller } = make(selected, { selectedVisibility: 'hide' });
    controller.setQuery('ban');
    expect(labels(controller)).toEqual(['Banana']);
    selected.push('Banana');
    controller.refresh();
    expect(labels(controller)).toEqual([]);
  });
});
