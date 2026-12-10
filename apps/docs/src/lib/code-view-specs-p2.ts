/** P2 specs for SQL: search options, extra diagnostics, diff, copy and annotation features. */
import {
  textOf,
  tick,
  type CodeViewEl,
  type CodeViewSpec,
} from './code-view-specs.js';

const root = (el: CodeViewEl) => el.shadowRoot!;
const q = <T extends Element = HTMLElement>(el: CodeViewEl, sel: string) =>
  root(el).querySelector<T>(sel);
const qa = <T extends Element = HTMLElement>(el: CodeViewEl, sel: string) => [
  ...root(el).querySelectorAll<T>(sel),
];
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
void textOf;
void wait;
void q;
void qa;

const spec = (
  id: string,
  title: string,
  description: string,
  expectedBehavior: string,
  code: string,
  check: CodeViewSpec['check'],
  props: Record<string, unknown> = {},
  language = 'sql',
): CodeViewSpec => ({
  id,
  title,
  description,
  expectedBehavior,
  code,
  language,
  props,
  check,
});

const statusSql =
  "SELECT status FROM orders -- status check\nWHERE note = 'status' AND status = 1\nORDER BY status";

const cssOf = (el: CodeViewEl): string =>
  JSON.stringify(
    ([] as unknown[])
      .concat((el.constructor as unknown as { styles: unknown }).styles)
      .map((st) => (st as { cssText?: string }).cssText ?? ''),
  );
const longOld = Array.from({ length: 30 }, (_, i) => `select ${i} from t;`);
const longNew = [...longOld];
longNew[3] = 'select 3 as changed from t;';
longNew[25] = 'select 25 as other from t;';

export const diffSpecs: CodeViewSpec[] = [
  spec(
    'CODEV-A24-F03',
    'Side-by-side layout',
    '`diff-layout="split"` shows both sides in aligned columns: removed lines on the left with a filler on the right, added lines the other way round. Below a container width of 36rem the layout falls back to inline through a container query.',
    'Rows keep both columns; the narrow fallback is part of the styles.',
    'select a, b\nfrom t\nwhere x = 1',
    async (el) => {
      const f: string[] = [];
      el['compareTo'] = 'select a\nfrom t\nwhere x = 1';
      await tick(el);
      const code = q(el, '.code')!;
      if (code.getAttribute('data-layout') !== 'split') f.push('not split');
      const rows = qa(el, '.line');
      const added = rows.find((r) => r.dataset['diff'] === 'added');
      const removed = rows.find((r) => r.dataset['diff'] === 'removed');
      if (!added?.querySelector('.empty-side')) f.push('no filler on added');
      if (!removed?.querySelector('.empty-side'))
        f.push('no filler on removed');
      const same = rows.find((r) => r.dataset['diff'] === 'same')!;
      if (same.querySelectorAll('.text').length !== 2)
        f.push('same row misses a side');
      if (!cssOf(el).includes('@container (max-width: 36rem)'))
        f.push('no narrow fallback');
      if (q(el, '.scroller')?.getAttribute('data-diff-layout') !== 'split')
        f.push('no container marker');
      return f;
    },
    { diffLayout: 'split' },
  ),
  spec(
    'CODEV-A24-F07',
    'Collapse unchanged regions',
    '`diff-context` collapses unchanged runs longer than the context into a "Show N unchanged lines" button; the full text stays available to search and copy.',
    'Two changes in 30 lines leave only the lines around them; expanding a run shows its lines.',
    longNew.join('\n'),
    async (el) => {
      const f: string[] = [];
      el['compareTo'] = longOld.join('\n');
      await tick(el);
      const gaps = qa<HTMLButtonElement>(el, '.diff-gap button');
      if (gaps.length !== 2) f.push(`gaps ${gaps.length}`);
      const shown = qa(el, '.line').length;
      if (shown >= 30) f.push(`${shown} rows shown`);
      if (!gaps[0]?.textContent?.match(/\d+ unchanged/))
        f.push('no count in the button');
      if (el['find']('select 10 ') !== 1) f.push('search lost hidden text');
      if (!(el['getText']() as string).includes('select 10 from t'))
        f.push('text lost');
      gaps[0]!.click();
      await tick(el);
      if (qa(el, '.diff-gap').length !== 1) f.push('expand did not remove gap');
      if (qa(el, '.line').length <= shown) f.push('expand showed no lines');
      return f;
    },
    { diffContext: 2 },
  ),
  spec(
    'CODEV-A24-F08',
    'Change navigation and summary',
    'The header shows `+added -removed`; `nextChange()` and `previousChange()` move between changes, wrap around and open a collapsed run that hides the change. F7 and Shift+F7 do the same.',
    'The summary matches the diff and navigation cycles through the changes.',
    longNew.join('\n'),
    async (el) => {
      const f: string[] = [];
      el['compareTo'] = longOld.join('\n');
      await tick(el);
      const sum = q(el, '.diff-summary')?.textContent?.trim();
      if (sum !== '+2 -2') f.push(`summary ${sum}`);
      const s = el['diffSummary'];
      if (s?.added !== 2 || s.removed !== 2) f.push('summary getter');
      const seq: number[] = [];
      for (let i = 0; i < 3; i++) {
        if (!el['nextChange']()) f.push('nextChange false');
        await tick(el);
        seq.push(el['currentChange']);
      }
      if (seq.join() !== '1,2,1') f.push(`order ${seq.join()}`);
      if (!qa(el, '.line').some((n) => n.textContent?.includes('as changed')))
        f.push('first change hidden');
      el['nextChange']();
      await tick(el);
      if (!qa(el, '.line').some((n) => n.textContent?.includes('as other')))
        f.push('second change not revealed');
      if (!el['previousChange']() || el['currentChange'] !== 1)
        f.push('previous');
      q(el, '.scroller')!.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'F7',
          bubbles: true,
          cancelable: true,
        }),
      );
      if (el['currentChange'] !== 2) f.push('F7');
      return f;
    },
    { diffContext: 1 },
  ),
  spec(
    'CODEV-A24-F09',
    'Formatter diff',
    '`showFormatDiff()` (or the `format-diff` attribute) shows the original against the formatted text and a badge that says whether the tokens are the same apart from spacing and letter case. It does nothing outside SQL.',
    'Only spacing and case change; the badge says so.',
    'select a,b from t where x=1',
    async (el) => {
      const f: string[] = [];
      if (!el['showFormatDiff']()) f.push('not available for sql');
      await tick(el);
      if (!qa(el, '.line[data-diff]').length) f.push('no diff rows');
      if (el['formatDiffTokensUnchanged'] !== true) f.push('tokens differ');
      if (!q(el, '.diff-badge')?.textContent?.includes('unchanged'))
        f.push('no badge');
      if (el['copyText']('before') !== el['code']) f.push('before text');
      if (!/SELECT/.test(el['getText']() as string)) f.push('not formatted');
      el['language'] = 'text';
      await tick(el);
      if (el['showFormatDiff']() !== false) f.push('text must refuse');
      return f;
    },
  ),
  spec(
    'CODEV-A24-F11',
    'Copy before or after',
    '`copy-source` accepts `before` and `after`: the copied text is exactly the original or the shown text, without diff markers or line numbers. `war-code-view-copy` reports the side.',
    'Each side copies exactly; the event names it.',
    'select a, b\nfrom t',
    async (el) => {
      const f: string[] = [];
      el['compareTo'] = 'select a\nfrom t';
      await tick(el);
      if (el['copyText']('before') !== 'select a\nfrom t') f.push('before');
      if (el['copyText']('after') !== 'select a, b\nfrom t') f.push('after');
      if (/^[+-]|\d\s/.test(el['copyText']('after'))) f.push('markers');
      const seen: string[] = [];
      el.addEventListener('war-code-view-copy', (e) => {
        seen.push((e as CustomEvent).detail.source);
        e.preventDefault();
      });
      el['copySource'] = 'before';
      await el['copy']();
      el['copySource'] = 'after';
      await el['copy']();
      if (seen.join() !== 'before,after') f.push(`events ${seen.join()}`);
      return f;
    },
    { lineNumbers: true },
  ),
];

export const p2Specs: CodeViewSpec[] = [
  ...diffSpecs,
  spec(
    'CODEV-A23-F04',
    'Case, whole-word and regex options',
    'The find bar has toggles for match case, whole word and regular expression. An invalid expression shows a message and no matches; a search that runs out of its time budget is stopped and reported.',
    'Each option changes the count; a bad pattern reports an error instead of throwing.',
    'SELECT a FROM t JOIN u ON t.id = u.id\nleft join v on v.id = t.id\nSELECT joined FROM j',
    async (el) => {
      const f: string[] = [];
      if (el['find']('join') !== 3) f.push(`plain ${el['find']('join')}`);
      if (el['find']('JOIN', { caseSensitive: true }) !== 1) f.push('case');
      if (el['find']('\\bjoin\\b', { regex: true }) !== 2) f.push('regex');
      if (el['find']('join', { wholeWord: true }) !== 2) f.push('whole word');
      if (el['find']('(', { regex: true }) !== 0) f.push('invalid found');
      if (el['searchError'] !== 'invalid') f.push('no invalid error');
      el['openFind']();
      await tick(el);
      el['find']('(', { regex: true });
      await tick(el);
      if (!q(el, '.find-count')?.textContent?.trim())
        f.push('no message in the find bar');
      if (qa(el, '.find-option').length !== 3) f.push('toggles');
      const btn = qa<HTMLButtonElement>(el, '.find-option')[0]!;
      el['find']('JOIN');
      btn.click();
      await tick(el);
      if (btn.getAttribute('aria-pressed') !== 'true') f.push('toggle state');
      if (el['matchCount'] !== 1) f.push('toggle did not apply case');
      const slow = el['find']('x', { budgetMs: -1 });
      if (slow !== 0 || el['searchError'] !== 'slow')
        f.push('budget not applied');
      return f;
    },
    { searchable: true },
  ),
  spec(
    'CODEV-A23-F06',
    'Search in collapsed and virtualized content',
    'Search runs on the full text, not on the rendered rows, so matches in parts that are not drawn are counted and navigation brings them into view.',
    'The counter equals a plain-text count; only a window of rows is rendered.',
    Array.from({ length: 3000 }, (_, i) => `select ${i} as n${i} from t;`).join(
      '\n',
    ),
    async (el) => {
      const f: string[] = [];
      const code = el['code'] as string;
      const expected = code.split('select 2999 ').length - 1;
      if (el['find']('select 2999 ') !== expected) f.push('count differs');
      if (el['find']('from t') !== 3000) f.push('total count');
      await tick(el);
      const rendered = qa(el, '.line').length;
      if (rendered >= 3000) f.push(`rendered all ${rendered} rows`);
      el['find']('n2999');
      await wait(30);
      await tick(el);
      if (!qa(el, '.line').some((n) => n.textContent?.includes('n2999')))
        f.push('match row not rendered after navigation');
      return f;
    },
    { searchable: true, virtualize: 200 },
  ),
  spec(
    'CODEV-A23-F07',
    'Search by token category',
    'The `categories` option limits matches to tokens of the chosen categories, so a word used as a column is not mixed with the same word inside a string or a comment.',
    'Only matches inside the chosen categories count; a select in the find bar sets the filter.',
    statusSql,
    async (el) => {
      const f: string[] = [];
      const all = el['find']('status');
      const ident = el['find']('status', { categories: ['identifier'] });
      const str = el['find']('status', { categories: ['string'] });
      const com = el['find']('status', { categories: ['comment'] });
      if (str !== 1) f.push(`string ${str}`);
      if (com !== 1) f.push(`comment ${com}`);
      if (ident !== all - str - com || ident < 3)
        f.push(`identifier ${ident} of ${all}`);
      el['openFind']();
      await tick(el);
      const sel = q<HTMLSelectElement>(el, '.find-category');
      if (!sel?.getAttribute('aria-label')) f.push('select not labelled');
      if (sel) {
        el['find']('status');
        sel.value = 'string';
        sel.dispatchEvent(new Event('change'));
        await tick(el);
        if (el['matchCount'] !== 1) f.push('select did not filter');
      }
      return f;
    },
    { searchable: true },
  ),
  spec(
    'CODEV-A23-F09',
    'Search events',
    '`war-code-view-search-change` fires with `{query, options, count, current}` whenever the search state changes, with `source` set to `api` or `ui`; changes in the same turn are merged into one event.',
    'One event per state change; closing the find bar sends an empty query.',
    'select a, b from t where a = 1',
    async (el) => {
      const f: string[] = [];
      const seen: Array<Record<string, unknown>> = [];
      el.addEventListener('war-code-view-search-change', (e) =>
        seen.push((e as CustomEvent).detail),
      );
      el['find']('a');
      el['find']('b');
      await wait(5);
      if (seen.length !== 1) f.push(`coalesced ${seen.length}`);
      if (seen[0]?.['query'] !== 'b' || seen[0]['count'] !== 1)
        f.push(`payload ${JSON.stringify(seen[0])}`);
      if (seen[0]?.['source'] !== 'api') f.push('source');
      el['openFind']();
      await tick(el);
      const input = q<HTMLInputElement>(el, '.find-input')!;
      input.value = 'from';
      input.dispatchEvent(new Event('input'));
      await wait(5);
      const last = seen[seen.length - 1]!;
      if (last['query'] !== 'from' || last['source'] !== 'ui')
        f.push('ui event');
      el['findNext']();
      await wait(5);
      if (seen[seen.length - 1]?.['current'] !== 1) f.push('current');
      el['closeFind']();
      await wait(5);
      if (seen[seen.length - 1]?.['query'] !== '') f.push('close event');
      return f;
    },
    { searchable: true },
  ),
];
