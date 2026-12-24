// `multiple` still loads on demand: what is done before it arrives is kept.
import { afterEach, describe, expect, it } from 'vitest';
import { WarMonthYearPicker } from './war-month-year-picker.js';

const feature = WarMonthYearPicker.features['multi'];
const real = feature.load;
const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
let tags = 0;

/** A multiple picker applying on demand, whose code is there or arrives when released. */
async function create(isLate: boolean) {
  let release = (): void => {};
  const gate = new Promise<void>((resolve) => (release = resolve));
  const module = await real();
  class Custom extends WarMonthYearPicker {
    static override features = {
      ...WarMonthYearPicker.features,
      multi: {
        ...feature,
        load: () => (isLate ? gate.then(() => module) : real()),
      },
    };
  }
  customElements.define(`war-myp-multi-${(tags += 1)}`, Custom);
  const el = new Custom();
  el.selectionMode = 'multiple';
  el.commitMode = 'apply';
  el.viewYear = 2024;
  return { el, release: () => release() };
}

const draftOf = (el: WarMonthYearPicker): string =>
  JSON.stringify((el as unknown as { _multiDraft: unknown })._multiDraft);

/** Lets the late code and the updates it causes finish. */
async function settle(el: WarMonthYearPicker): Promise<void> {
  await flush();
  await el.updateComplete;
  await flush();
}

/** What a picker ends with after a month is clicked as soon as it can be, once opened. */
async function pickAtOnce(isLate: boolean) {
  const { el, release } = await create(isLate);
  document.body.append(el);
  await flush();
  el.open = true;
  await flush();
  await flush();
  // The feature draws the grid: a late one has nothing to click yet.
  expect(!!el.shadowRoot!.querySelector('.myp-cell')).toBe(!isLate);
  release();
  await settle(el);
  el.shadowRoot!.querySelector<HTMLButtonElement>('.myp-cell')!.click();
  await settle(el);
  const selected = el.shadowRoot!.querySelectorAll('[aria-selected=true]');
  const state = {
    draft: draftOf(el),
    value: JSON.stringify(el.multiValue),
    selected: [...selected].map((node) => node.textContent?.trim()),
  };
  el.remove();
  return state;
}

describe('multiple selection arriving late', () => {
  afterEach(() => document.body.replaceChildren());

  it('keeps an early opening and takes the first click on a month', async () => {
    const late = await pickAtOnce(true);
    expect(late.draft).toContain('2024');
    expect(late).toEqual(await pickAtOnce(false));
  });

  it('stages the selection of a picker created already open', async () => {
    const { el, release } = await create(true);
    el.multiValue = [{ year: 2024, month: 5 }];
    el.setAttribute('open', '');
    document.body.append(el);
    await flush();
    release();
    await settle(el);
    expect(draftOf(el)).toContain('2024');
  });
});
