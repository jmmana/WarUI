import { afterEach, describe, expect, it } from 'vitest';
import { provideFeatures } from '../../base/features.js';
import { WarMonthYearPicker } from './war-month-year-picker.js';
import * as multi from './features/multi.js';
import * as panel from './features/panel.js';

const feature = WarMonthYearPicker.features['panel'];
const real = feature.load;
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
let tags = 0;

/** A picker class whose calendar is there from the start, or arrives when released. */
function define(isLate: boolean) {
  let release = (): void => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  class Custom extends WarMonthYearPicker {
    static override features = {
      ...WarMonthYearPicker.features,
      panel: { ...feature, load: () => (isLate ? gate.then(real) : real()) },
    };
  }
  customElements.define(`war-myp-late-${(tags += 1)}`, Custom);
  provideFeatures(Custom, isLate ? { multi } : { multi, panel });
  return { Custom, release: () => release() };
}

/** Opens a picker, acts before a late calendar arrives, and reports what it ends with. */
async function run(
  isLate: boolean,
  setup: (el: WarMonthYearPicker) => void,
  act: (el: WarMonthYearPicker) => void = () => {},
) {
  const { Custom, release } = define(isLate);
  const el = new Custom();
  const events: string[] = [];
  for (const name of ['war-open', 'war-value-change', 'war-draft-change', 'war-view-year-change', 'war-selection-change'])
    el.addEventListener(name, () => events.push(name));
  setup(el);
  document.body.append(el);
  await flush();
  el.open = true;
  await flush();
  await flush();
  act(el);
  await flush();
  release();
  await el.updateComplete;
  await flush();
  const all = (selector: string) => [...el.shadowRoot!.querySelectorAll(selector)];
  const state = el as unknown as { _multiDraft: unknown; viewYear: number };
  const result = {
    events,
    draft: JSON.stringify(state._multiDraft),
    year: state.viewYear,
    value: JSON.stringify([el.value, el.multiValue]),
    selected: all('[aria-selected=true]').map((node) => node.textContent?.trim()),
    cells: all('.myp-cell').length,
  };
  el.remove();
  return result;
}

describe('calendar arriving after the picker opened', () => {
  afterEach(() => document.body.replaceChildren());

  it('keeps the staged multi selection', async () => {
    const setup = (el: WarMonthYearPicker): void => {
      el.selectionMode = 'multiple';
      el.commitMode = 'apply';
      el.defaultValue = undefined;
      el.viewYear = 2024;
    };
    const act = (el: WarMonthYearPicker): void => {
      el.shadowRoot!.querySelector<HTMLButtonElement>('.myp-cell')!.click();
    };
    const late = await run(true, setup, act);
    expect(late.draft).toContain('2024');
    expect(late).toEqual(await run(false, setup, act));
  });

  it('loads availability and announces it no more often', async () => {
    const calls: number[][] = [[], []];
    const results = [];
    for (const [index, isLate] of [true, false].entries())
      results.push(
        await run(isLate, (el) => {
          el.value = '2024-05';
          el.announceAvailability = true;
          el.loadAvailability = (year: number) => {
            calls[index]!.push(year);
            return Promise.resolve({});
          };
        }),
      );
    expect(calls[0]).toEqual(calls[1]);
    expect(results[0]).toEqual(results[1]);
  });

  it('has the calendar drawn when updateComplete resolves', async () => {
    const { Custom, release } = define(true);
    const el = new Custom();
    document.body.append(el);
    await el.updateComplete;
    el.open = true;
    setTimeout(release, 20);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelectorAll('.myp-cell')).toHaveLength(12);
  });
});
