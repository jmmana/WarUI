import { afterEach, describe, expect, it, vi } from 'vitest';
import example from '../examples/tree-view/TREE-A17-F27.js';
import {
  ADVICE,
  formatAnswers,
  getRule,
  parseAnswers,
  QUESTIONS,
  type Answers,
} from './tree-view-grid-rules.js';

afterEach(() => {
  document.body.innerHTML = '';
  history.replaceState(null, '', '/');
});

/** Every combination of answers. */
const combinations = QUESTIONS.reduce<Answers[]>(
  (all, { name, options }) =>
    all.flatMap((answers) =>
      options.map(([value]) => ({ ...answers, [name]: value })),
    ),
  [{} as Answers],
);

describe('tree grid or data grid guide', () => {
  it('gives at least two reasons and one trade-off for every answer', () => {
    for (const answers of combinations) {
      const advice = ADVICE[getRule(answers).outcome];
      expect(advice.reasons.length).toBeGreaterThanOrEqual(2);
      expect(advice.tradeoffs.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('answers a contradiction with the hybrid and a borderline with both', () => {
    const base = parseAnswers('');
    expect(getRule(base).outcome).toBe('tree-grid');
    expect(getRule({ ...base, advanced: 'yes' }).outcome).toBe('hybrid');
    expect(getRule({ ...base, filtering: 'yes' }).outcome).toBe('both');
    expect(getRule({ ...base, hierarchy: 'no' }).outcome).toBe('data-grid');
  });

  it('writes every rule into the page for readers without scripts', () => {
    const page = new DOMParser().parseFromString(
      example.staticHtml!,
      'text/html',
    );
    expect(page.querySelectorAll('tbody tr')).toHaveLength(5);
    expect(page.body.textContent).toContain('Tree grid (war-tree-grid)');
  });

  it('keeps the answers in the address and ignores unknown ones', () => {
    const answers = parseAnswers('?columns=many&size=huge');
    expect(answers).toMatchObject({ columns: 'many', size: 'small' });
    expect(parseAnswers(formatAnswers('?tab=1', answers))).toEqual(answers);
    expect(formatAnswers('?tab=1', answers)).toContain('tab=1');
  });

  it('follows the radio buttons in the advice, the table and the preview', async () => {
    const target = document.body.appendChild(document.createElement('div'));
    await example.render(target, {});
    expect(target.querySelectorAll('fieldset > legend')).toHaveLength(6);
    expect(target.querySelector('figure war-tree-grid')).not.toBeNull();
    target
      .querySelector<HTMLInputElement>('[name=hierarchy][value=no]')!
      .click();
    const region = target.querySelector('[aria-live=polite]')!;
    expect(region.querySelector('h3')!.textContent).toContain('war-grid');
    expect(target.querySelector('[aria-current] td')!.textContent).toBe(
      'Hierarchy is not the primary navigation',
    );
    expect(location.search).toContain('hierarchy=no');
    await vi.waitFor(() =>
      expect(target.querySelector('figure war-grid')).not.toBeNull(),
    );
  }, 30_000);
});
