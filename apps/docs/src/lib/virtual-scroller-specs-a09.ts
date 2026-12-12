import {
  virtualScrollerSpec as spec,
  type VirtualScrollerHarness,
  type VirtualScrollerSpec,
} from './virtual-scroller-harness.js';

type Scroller = VirtualScrollerHarness['s'];
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const nums = (n: number) => Array.from({ length: n }, (_, i) => i);
const root = (s: Scroller) => s.shadowRoot!;
const view = (s: Scroller) => root(s).querySelector('.viewport') as HTMLElement;
const nodes = (s: Scroller) => [
  ...root(s).querySelectorAll<HTMLElement>('.item'),
];
const node = (s: Scroller, i: number) =>
  nodes(s).find((n) => Number(n.dataset.index) === i);
const px = (value: string) => Number.parseFloat(value);
const key = (s: Scroller, k: string, init: KeyboardEventInit = {}) => {
  view(s).dispatchEvent(
    new KeyboardEvent('keydown', { key: k, bubbles: true, ...init }),
  );
  return wait(10).then(() => s.updateComplete);
};
/** An element inside a wrapper that has its own direction. */
const inside = async (
  h: VirtualScrollerHarness,
  dir: string,
  props: Record<string, unknown>,
) => {
  const wrapper = document.createElement('div');
  wrapper.setAttribute('dir', dir);
  h.s.parentElement?.append(wrapper);
  const el = document.createElement(
    'war-virtual-scroller',
  ) as unknown as Scroller;
  Object.assign(el, props);
  wrapper.append(el);
  await el.updateComplete;
  return { wrapper, el };
};
const base = {
  itemSize: 60,
  width: 400,
  height: 100,
  overscan: 3,
  orientation: 'horizontal',
  label: 'Cards',
};

/** A09 Internationalization and RTL. */
export const virtualScrollerSpecsA09: VirtualScrollerSpec[] = [
  spec(
    'VIRT-A09-F01',
    'Direction inheritance and explicit dir option',
    'The direction comes from dir or the nearest ancestor, is exposed as resolvedDir and reports changes once.',
    { ...base },
    async (h) => {
      const { wrapper, el } = await inside(h, 'rtl', {
        ...base,
        items: nums(1000),
      });
      const seen: unknown[] = [];
      el.addEventListener('war-dirchange', (e) =>
        seen.push((e as CustomEvent).detail.dir),
      );
      h.check(el.resolvedDir === 'rtl', 'the wrapper sets rtl');
      h.check(
        px(node(el, 0)!.style.right) === 0,
        'item 0 sits flush with the inline-start edge, on the right',
      );
      el.setAttribute('dir', 'ltr');
      await wait(10);
      h.check(el.resolvedDir === 'ltr', 'an explicit dir wins');
      h.check(px(node(el, 0)!.style.left) === 0, 'and item 0 is on the left');
      el.removeAttribute('dir');
      await wait(10);
      seen.length = 0;
      wrapper.setAttribute('dir', 'ltr');
      await wait(20);
      h.check(
        seen.length === 1 && seen[0] === 'ltr',
        'an ancestor change is reported once with the new value',
      );
      const vertical = await inside(h, 'rtl', {
        ...base,
        orientation: 'vertical',
        height: 200,
        items: nums(100),
      });
      h.check(
        vertical.el.resolvedDir === 'rtl',
        'vertical lists inherit it as well',
      );
      wrapper.remove();
      vertical.wrapper.remove();
    },
  ),
  spec(
    'VIRT-A09-F02',
    'Logical-property item positioning',
    'Items use inset-inline-start and friends, so padding and gaps mirror with the direction.',
    {
      ...base,
      logicalPositioning: true,
      paddingStart: 48,
      paddingEnd: 16,
      gap: 4,
    },
    async (h) => {
      h.s.items = nums(10);
      await h.settle();
      const values = (s: Scroller) =>
        nodes(s).map((n) => n.style.getPropertyValue('inset-inline-start'));
      h.check(
        nodes(h.s).every(
          (n) =>
            n.style.getPropertyValue('inset-inline-start') !== '' &&
            n.style.left === '' &&
            n.style.right === '',
        ),
        'no physical left or right is written',
      );
      h.check(
        px(node(h.s, 0)!.style.getPropertyValue('inset-inline-start')) >= 48,
        'paddingStart pushes the first item from the inline-start edge',
      );
      const total = h.s.getTotalSize();
      h.check(
        total === 48 + 10 * 60 + 9 * 4 + 16,
        `the inline size is padding + items + gaps + padding (${total})`,
      );
      const ltr = values(h.s);
      const rtl = await inside(h, 'rtl', {
        ...base,
        logicalPositioning: true,
        paddingStart: 48,
        paddingEnd: 16,
        gap: 4,
        items: nums(10),
      });
      h.check(
        JSON.stringify(values(rtl.el)) === JSON.stringify(ltr),
        'the logical values are the same in rtl',
      );
      h.check(rtl.el.getTotalSize() === total, 'and so is the total size');
      rtl.wrapper.remove();
    },
  ),
  spec(
    'VIRT-A09-F03',
    'Normalized logical scroll offset',
    'Every scroll model gives 0 at the inline-start edge and growing values toward the end.',
    { ...base },
    async (h) => {
      const { wrapper, el } = await inside(h, 'rtl', {
        ...base,
        items: nums(100),
      });
      const raws: Record<string, (logical: number, max: number) => number> = {
        negative: (l) => -l,
        reverse: (l) => l,
        default: (l, max) => max - l,
      };
      const max = el.getMaxScrollOffset();
      h.check(max === 100 * 60 - 400, 'the maximum offset is size minus view');
      for (const [model, toRaw] of Object.entries(raws)) {
        el.scrollModel = model as never;
        await el.updateComplete;
        view(el).scrollLeft = toRaw(0, max);
        view(el).dispatchEvent(new Event('scroll'));
        await wait(5);
        h.check(el.getScrollOffset() === 0, `${model}: 0 at the start edge`);
        view(el).scrollLeft = toRaw(300, max);
        view(el).dispatchEvent(new Event('scroll'));
        await wait(5);
        h.check(el.getScrollOffset() === 300, `${model}: 300 after scrolling`);
        await el.scrollToOffset(1000);
        h.check(
          Math.abs(el.getScrollOffset() - 1000) <= 1 &&
            view(el).scrollLeft === toRaw(1000, max),
          `${model}: scrollToOffset round-trips and writes the raw value`,
        );
      }
      const payloads: number[] = [];
      el.addEventListener('war-scroll', (e) =>
        payloads.push((e as CustomEvent).detail.offset),
      );
      el.scrollModel = 'negative';
      view(el).scrollLeft = -250;
      view(el).dispatchEvent(new Event('scroll'));
      await wait(5);
      h.check(
        payloads.at(-1) === 250,
        'the scroll event has the logical offset',
      );
      h.check(
        ['negative', 'reverse', 'default'].includes(
          (el as unknown as { rawModel(): string }).rawModel(),
        ),
        'a model is always known',
      );
      wrapper.remove();
    },
  ),
  spec(
    'VIRT-A09-F04',
    'Correct visible range computation in RTL',
    'The same logical offset gives the same range in either direction, with no extra rows.',
    { ...base, overscan: 2 },
    async (h) => {
      const ltr = h.s;
      ltr.items = nums(100000);
      await h.settle();
      const { wrapper, el } = await inside(h, 'rtl', {
        ...base,
        overscan: 2,
        items: nums(100000),
      });
      for (const at of [0, 1234, 300000, 5999000]) {
        await ltr.scrollToOffset(at);
        await el.scrollToOffset(at);
        await h.settle();
        await el.updateComplete;
        h.check(
          JSON.stringify(ltr.getVisibleRange()) ===
            JSON.stringify(el.getVisibleRange()),
          `the range at ${at} is identical`,
        );
        h.check(
          nodes(el).length <= Math.ceil(400 / 60) + 1 + 2 * 2 + 1,
          'the DOM holds the visible rows plus the overscan',
        );
      }
      const ranges: unknown[] = [];
      el.addEventListener('war-rangechange', (e) =>
        ranges.push((e as CustomEvent).detail),
      );
      await el.scrollToOffset(6000);
      ranges.length = 0;
      for (const step of [6001, 6002, 6003, 6004]) {
        await el.scrollToOffset(step);
        await el.updateComplete;
      }
      h.check(
        ranges.length === 0,
        'no range event while the indices stay the same',
      );
      wrapper.remove();
    },
  ),
  spec(
    'VIRT-A09-F05',
    'Direction-aware scrollToIndex alignment',
    'start, end, center and nearest are logical, clamped at the ends and the same in both directions.',
    { ...base },
    async (h) => {
      const { wrapper, el } = await inside(h, 'rtl', {
        ...base,
        items: nums(5000),
      });
      const ends: unknown[] = [];
      el.addEventListener('war-scrollrequestend', (e) =>
        ends.push((e as CustomEvent).detail),
      );
      await el.scrollToIndex(200, { align: 'start' });
      h.check(
        el.getScrollOffset() === 200 * 60,
        'start touches the start edge',
      );
      await el.scrollToIndex(300, { align: 'end' });
      h.check(
        el.getScrollOffset() === 300 * 60 + 60 - 400,
        'end mirrors start',
      );
      await el.scrollToIndex(250, { align: 'center' });
      h.check(
        Math.abs(el.getScrollOffset() - (250 * 60 + 30 - 200)) <= 1,
        'center puts the item in the middle',
      );
      const before = el.getScrollOffset();
      await el.scrollToIndex(Math.floor(before / 60) + 2, { align: 'auto' });
      h.check(
        el.getScrollOffset() === before,
        'nearest does not move for a visible item',
      );
      await el.scrollToIndex(4999, { align: 'start' });
      h.check(
        el.getScrollOffset() === el.getMaxScrollOffset(),
        'alignment is clamped at the end',
      );
      await el.scrollToIndex(0, { align: 'end' });
      h.check(el.getScrollOffset() === 0, 'and at the start');
      h.check(
        ends.length >= 5,
        `one end event per request that moves (${ends.length})`,
      );
      wrapper.remove();
    },
  ),
  spec(
    'VIRT-A09-F06',
    'Runtime direction switching with position preservation',
    'A flip of the direction keeps the first visible item, or resets when preservation is off.',
    { ...base },
    async (h) => {
      const { wrapper, el } = await inside(h, 'ltr', {
        ...base,
        items: nums(1000),
      });
      const flips: unknown[] = [];
      el.addEventListener('war-dirchange', (e) =>
        flips.push((e as CustomEvent).detail.dir),
      );
      await el.scrollToIndex(340, { align: 'start' });
      wrapper.setAttribute('dir', 'rtl');
      await wait(30);
      await el.updateComplete;
      h.check(flips.length === 1 && flips[0] === 'rtl', 'one change event');
      h.check(
        el.getVisibleRange().visibleStart === 340,
        'item 340 is still the first visible item',
      );
      h.check(
        px(node(el, 340)!.style.right) === 340 * 60,
        'and it now sits on the right',
      );
      el.preservePositionOnDirChange = false;
      wrapper.setAttribute('dir', 'ltr');
      await wait(30);
      await el.updateComplete;
      h.check(
        el.getScrollOffset() === 0,
        'with preservation off the list resets',
      );
      wrapper.remove();
    },
  ),
  spec(
    'VIRT-A09-F07',
    'Logical keyboard navigation',
    'ArrowLeft goes to the next item in a horizontal rtl list and Home and End are logical.',
    { ...base, focusMode: 'roving' },
    async (h) => {
      const { wrapper, el } = await inside(h, 'rtl', {
        ...base,
        focusMode: 'roving',
        items: nums(100000),
      });
      await key(el, 'ArrowLeft');
      await key(el, 'ArrowLeft');
      h.check(el.activeIndex === 2, 'ArrowLeft increments in rtl');
      await key(el, 'ArrowRight');
      h.check(el.activeIndex === 1, 'ArrowRight decrements');
      await key(el, 'End');
      h.check(el.activeIndex === 99999, 'End goes to the last item');
      h.check(!!node(el, 99999), 'which is rendered');
      await key(el, 'Home');
      h.check(el.activeIndex === 0, 'Home goes to the first');
      await key(el, 'PageDown');
      h.check(el.activeIndex >= 5, 'Page Down moves by the visible items');
      const input = document.createElement('input');
      const typing = await inside(h, 'rtl', {
        ...base,
        renderItem: () => input,
        items: nums(100),
      });
      input.dispatchEvent(
        new KeyboardEvent('keydown', {
          key: 'ArrowLeft',
          bubbles: true,
          composed: true,
        }),
      );
      await wait(10);
      h.check(
        typing.el.activeIndex === -1,
        'keys inside an input are left alone',
      );
      const ltr = await inside(h, 'ltr', {
        ...base,
        items: nums(100),
      });
      await key(ltr.el, 'ArrowRight');
      h.check(ltr.el.activeIndex === 1, 'ltr uses ArrowRight');
      for (const w of [wrapper, typing.wrapper, ltr.wrapper]) w.remove();
    },
  ),
  spec(
    'VIRT-A09-F08',
    'Localizable loading, empty and error states',
    'Built-in strings follow the locale, with overrides first and English last, and never come out empty.',
    { ...base, orientation: 'vertical', height: 200 },
    async (h) => {
      const shown = (s: Scroller) =>
        root(s).querySelector('.state')?.textContent?.trim() ?? '';
      const make = (props: Record<string, unknown>) =>
        h.fresh({ ...base, orientation: 'vertical', height: 200, ...props });
      const empty = await make({ items: [] });
      h.check(shown(empty) === 'No data', 'English by default');
      const viewportBefore = view(empty);
      empty.locale = 'de';
      await empty.updateComplete;
      h.check(shown(empty) === 'Keine Daten', 'the locale swaps the text');
      h.check(view(empty) === viewportBefore, 'without remounting the list');
      empty.locale = 'ar';
      await empty.updateComplete;
      h.check(shown(empty) === 'لا توجد بيانات', 'Arabic');
      h.check(empty.resolvedDir === 'rtl', 'and the direction follows');
      empty.locale = 'he';
      await empty.updateComplete;
      h.check(empty.resolvedDir === 'rtl', 'Hebrew is rtl as well');
      empty.locale = 'de-AT';
      await empty.updateComplete;
      h.check(
        shown(empty) === 'Keine Daten',
        'a region falls back to its language',
      );
      empty.locale = 'xx';
      await empty.updateComplete;
      h.check(
        shown(empty) === 'No data',
        'an unknown locale falls back to English',
      );
      (
        empty.constructor as unknown as {
          registerLocale(l: string, m: Record<string, string>): void;
        }
      ).registerLocale('xx', { noData: 'Nada aqui' });
      empty.locale = 'xx-YY';
      await empty.updateComplete;
      h.check(shown(empty) === 'Nada aqui', 'a registered locale is used');
      empty.locale = 'de';
      empty.messages = { noData: 'Leer' };
      await empty.updateComplete;
      h.check(shown(empty) === 'Leer', 'an instance override wins');
      empty.messages = { noData: '' };
      await empty.updateComplete;
      h.check(
        shown(empty) === 'Keine Daten',
        'an empty override never leaves an empty or raw text',
      );
      const loading = await make({ items: [], loading: true, locale: 'ja' });
      h.check(shown(loading) === '読み込み中', 'the loading text');
      loading.locale = 'fa';
      await loading.updateComplete;
      h.check(
        shown(loading).length > 0 && shown(loading) !== 'loading',
        'Persian',
      );
    },
  ),
  spec(
    'VIRT-A09-F09',
    'Localized screen-reader announcements with plural rules',
    'Messages pick a plural form per language and format numbers for the locale and numbering system.',
    { ...base, orientation: 'vertical', height: 200, announceThrottleMs: 0 },
    async (h) => {
      const say = (locale: string, count: number, numbering = '') => {
        h.s.locale = locale;
        h.s.numberingSystem = numbering;
        return (
          h.s as unknown as {
            t(key: string, values: Record<string, number>): string;
          }
        ).t('loadDone', { count, total: 100 });
      };
      h.check(/1 result loaded/u.test(say('en', 1)), 'en one');
      h.check(/2 results loaded/u.test(say('en', 2)), 'en other');
      const arabic = [0, 1, 2, 5, 11, 100].map((n) => say('ar', n));
      h.check(
        new Set(arabic).size === 6,
        'Arabic reads six different forms for 0, 1, 2, 5, 11 and 100',
      );
      h.check(
        /نتيجة واحدة/u.test(arabic[1]!) && /نتيجتين/u.test(arabic[2]!),
        'one and two use their own words',
      );
      h.check(/Загружен 1 результат/u.test(say('ru', 1)), 'ru one');
      h.check(/результата/u.test(say('ru', 3)), 'ru few');
      h.check(/результатов/u.test(say('ru', 11)), 'ru many');
      h.check(/wynik,/u.test(say('pl', 1)), 'pl one');
      h.check(/件/u.test(say('ja', 5)), 'ja has one form');
      h.check(
        /١١/u.test(say('ar', 11, 'arab')),
        'numbers follow the numbering system',
      );
      h.check(/1,234/u.test(say('en', 1234)), 'and grouping separators');
      h.s.locale = 'en';
      h.s.numberingSystem = '';
      const api = {
        fetchRange: (r: { start: number; end: number }) =>
          wait(5).then(() =>
            nums(r.end - r.start).map((i) => ({ id: r.start + i })),
          ),
      };
      const a = await h.fresh({
        ...base,
        orientation: 'vertical',
        height: 200,
        announceThrottleMs: 40,
        fetchRange: api.fetchRange,
        totalCount: 500,
        blockSize: 20,
      });
      const spoken: string[] = [];
      a.addEventListener('war-announce', (e) =>
        spoken.push((e as CustomEvent).detail.message),
      );
      await wait(120);
      h.check(spoken.length === 1, 'one announcement per throttle window');
      const live = root(a).querySelector('[data-live="polite"]')!;
      h.check(live.textContent === spoken[0], 'it reaches the live region');
      a.disableAnnouncements = true;
      await a.updateComplete;
      h.check(live.textContent === '', 'turning them off clears the region');
    },
  ),
  spec(
    'VIRT-A09-F10',
    'Locale-aware position indicator and numbering systems',
    'The indicator formats its numbers with Intl.NumberFormat, stays isolated and takes a custom formatter.',
    {
      ...base,
      orientation: 'vertical',
      height: 200,
      positionIndicator: true,
      locale: 'fa',
      numberingSystem: 'arabext',
    },
    async (h) => {
      h.s.items = nums(50000);
      await h.settle();
      const text = () =>
        root(h.s).querySelector('.position')?.textContent ?? '';
      const f = new Intl.NumberFormat('fa', { numberingSystem: 'arabext' });
      h.check(
        text().includes(f.format(1)) && text().includes(f.format(50000)),
        'the digits come from Intl.NumberFormat for the locale',
      );
      h.check(
        !!root(h.s).querySelector('.position bdi'),
        'the numbers sit in a bidi isolate',
      );
      await h.scroll(60 * 1233);
      h.check(text().includes(f.format(1234)), 'it follows the scroll');
      h.s.locale = 'en';
      h.s.numberingSystem = '';
      await h.settle();
      h.check(/1,234 of 50,000/u.test(text()), 'grouping separators');
      let seen: number[] = [];
      h.s.formatPosition = (first, last, total) => {
        seen = [first, last, total];
        return `${first}-${last}/${total}`;
      };
      await h.settle();
      h.check(
        seen[2] === 50000 && seen[0] === 1234 && text().includes('/50000'),
        'a custom function gets first, last and total',
      );
    },
  ),
  spec(
    'VIRT-A09-F11',
    'Locale-adaptive alphabetical index rail',
    'The rail takes its letters from the language and groups with Intl.Collator.',
    {
      ...base,
      orientation: 'vertical',
      height: 300,
      indexRailAlphabet: 'auto',
      locale: 'sv',
    },
    async (h) => {
      const labels = (s: Scroller) =>
        [...root(s).querySelectorAll<HTMLElement>('.rail button')].map(
          (b) => b.dataset.label,
        );
      const groups = (s: Scroller) => s.getGroups().map((g) => String(g.key));
      h.s.items = ['Åke', 'Ärlig', 'Östen', 'Zeb', 'Anna', 'Bo', '42', 'Örjan'];
      await h.settle();
      const sv = labels(h.s);
      h.check(
        sv.slice(-4).join('') === 'ÅÄÖ#' && sv[0] === 'A',
        'Swedish adds Å Ä Ö after Z',
      );
      h.check(
        groups(h.s).join() === 'A,B,Z,Å,Ä,Ö,#',
        'items land in their letter in rail order',
      );
      const es = await h.fresh({
        ...base,
        orientation: 'vertical',
        height: 300,
        indexRailAlphabet: 'auto',
        locale: 'es',
        items: ['Nube', 'Ñandú', 'Oso'],
      });
      h.check(
        labels(es).join('').includes('NÑO') && groups(es).join() === 'N,Ñ,O',
        'Spanish has Ñ between N and O',
      );
      const tr = await h.fresh({
        ...base,
        orientation: 'vertical',
        height: 300,
        indexRailAlphabet: 'auto',
        locale: 'tr',
        items: ['ışık', 'İstanbul', 'Irmak', 'iğne'],
      });
      h.check(
        groups(tr).join() === 'I,İ',
        'Turkish keeps dotted and dotless i apart',
      );
      const custom = await h.fresh({
        ...base,
        orientation: 'vertical',
        height: 300,
        indexRailAlphabet: ['X', 'Y'],
        indexRailOther: '*',
        items: ['xray', 'yankee', 'zulu'],
      });
      h.check(
        labels(custom).join() === 'X,Y,*' && groups(custom).join() === 'X,Y,*',
        'a custom alphabet and a custom other bucket',
      );
      const hide = await h.fresh({
        ...base,
        orientation: 'vertical',
        height: 300,
        indexRailAlphabet: 'auto',
        emptyIndexBehavior: 'hide',
        items: ['Ann', 'Bob'],
      });
      h.check(labels(hide).join() === 'A,B', 'empty letters can be hidden');
      const picks: unknown[] = [];
      h.s.addEventListener('war-indexselect', (e) =>
        picks.push((e as CustomEvent).detail.label),
      );
      root(h.s)
        .querySelector<HTMLElement>('.rail button[data-label="Ö"]')!
        .click();
      await h.settle();
      h.check(picks.join() === 'Ö', 'a letter reports its selection');
    },
  ),
  spec(
    'VIRT-A09-F12',
    'Index rail for non-alphabetic scripts',
    'Hangul and kana group by arithmetic and tables of a few dozen characters; other scripts bring their own key.',
    { ...base, orientation: 'vertical', height: 300 },
    async (h) => {
      const groups = (s: Scroller) => s.getGroups().map((g) => String(g.key));
      const ko = await h.fresh({
        ...base,
        orientation: 'vertical',
        height: 300,
        indexRailStrategy: 'hangul-initial',
        items: ['가나다', '나라', '다리', '라면', '한글', '까치'],
      });
      h.check(
        groups(ko).join() === 'ㄱ,ㄲ,ㄴ,ㄷ,ㄹ,ㅎ',
        'syllables map to their initial consonant',
      );
      const ja = await h.fresh({
        ...base,
        orientation: 'vertical',
        height: 300,
        indexRailStrategy: 'kana-row',
        items: ['あいう', 'カナ', 'がっこう', 'ぱん', 'ゃ', 'わたし', 'x'],
      });
      h.check(
        groups(ja).join() === 'あ,か,や,は,わ,#' ||
          groups(ja).sort().join() ===
            ['あ', 'か', 'や', 'は', 'わ', '#'].sort().join(),
        'kana map to their row, katakana, small and voiced forms included',
      );
      (
        h.s.constructor as unknown as {
          registerIndexStrategy(
            n: string,
            f: (item: unknown) => { label: string },
          ): void;
        }
      ).registerIndexStrategy('pinyin', (item) => ({
        label: (item as { py: string }).py[0]!.toUpperCase(),
      }));
      const zh = await h.fresh({
        ...base,
        orientation: 'vertical',
        height: 300,
        indexRailStrategy: 'pinyin',
        items: [{ py: 'beijing' }, { py: 'shanghai' }, { py: 'bao' }],
      });
      h.check(
        groups(zh).sort().join() === 'B,S',
        'a registered strategy supplies the label',
      );
      const own = await h.fresh({
        ...base,
        orientation: 'vertical',
        height: 300,
        indexRailStrategy: (item: unknown) => ({
          label: `n${String(item).length}`,
        }),
        items: ['a', 'bb', 'c'],
      });
      h.check(groups(own).sort().join() === 'n1,n2', 'a function works too');
    },
  ),
  spec(
    'VIRT-A09-F13',
    'Bidirectional item content isolation',
    'Items can follow their first strong character and sit in a bidi isolate.',
    { ...base, orientation: 'vertical', height: 300 },
    async (h) => {
      h.s.items = ['שלום (A1)', 'Hello (שלום)', '123'];
      await h.settle();
      h.check(
        nodes(h.s).every((n) => !n.hasAttribute('dir')),
        'inherit adds nothing',
      );
      h.s.itemDir = 'auto';
      h.s.isolateItems = true;
      await h.settle();
      h.check(
        nodes(h.s).every(
          (n) =>
            n.getAttribute('dir') === 'auto' && n.hasAttribute('data-isolate'),
        ),
        'auto and isolation reach every item root',
      );
      h.s.itemDirResolver = (item) =>
        String(item).startsWith('123') ? 'ltr' : 'auto';
      await h.settle();
      h.check(
        node(h.s, 2)?.getAttribute('dir') === 'ltr' &&
          node(h.s, 0)?.getAttribute('dir') === 'auto',
        'the resolver overrides one item',
      );
      h.check(
        nodes(h.s).every((n) => n.style.height === '60px'),
        'measurement is unchanged',
      );
      h.s.isolateItems = false;
      await h.settle();
      h.check(
        nodes(h.s).every((n) => !n.hasAttribute('data-isolate')),
        'isolation can be switched off to compare',
      );
    },
  ),
  spec(
    'VIRT-A09-F14',
    'Dynamic measurement on logical axes',
    'Sizes measured before the anchor shift the logical offset so the visible item stays still, in both directions.',
    { ...base, measureItems: true, itemSize: 60 },
    async (h) => {
      for (const dir of ['ltr', 'rtl']) {
        const { wrapper, el } = await inside(h, dir, {
          ...base,
          measureItems: true,
          items: nums(3000),
        });
        await el.scrollToIndex(1500, { align: 'start' });
        const gap = () => el.offsetOf(1500) - el.getScrollOffset();
        const before = gap();
        for (const i of [10, 20, 30]) el.measure(i, 100);
        await wait(10);
        await el.updateComplete;
        h.check(
          Math.abs(gap() - before) <= 1,
          `${dir}: the anchor stays within 1px when earlier items grow`,
        );
        h.check(
          el.getVisibleRange().visibleStart === 1500,
          `${dir}: and is still the first visible item`,
        );
        const rows = nodes(el).length;
        el.measure(40, 80);
        await el.updateComplete;
        h.check(nodes(el).length === rows, `${dir}: no extra rows are drawn`);
        wrapper.remove();
      }
    },
  ),
  spec(
    'VIRT-A09-F15',
    'Sticky and pinned items at logical edges',
    'pinStart and pinEnd keep items at the inline edges in either direction and always mounted.',
    { ...base, pinStart: 1, pinEnd: 1 },
    async (h) => {
      for (const dir of ['ltr', 'rtl']) {
        const { wrapper, el } = await inside(h, dir, {
          ...base,
          pinStart: 1,
          pinEnd: 1,
          items: nums(365),
        });
        await el.scrollToIndex(200, { align: 'start' });
        await el.updateComplete;
        const side = dir === 'rtl' ? 'right' : 'left';
        const scroll = el.getScrollOffset();
        const first = node(el, 0);
        const last = node(el, 364);
        h.check(!!first && !!last, `${dir}: pinned items stay in the DOM`);
        h.check(
          Math.abs(px(first!.style.getPropertyValue(side)) - scroll) <= 1,
          `${dir}: the start item rides the inline-start edge`,
        );
        h.check(
          Math.abs(
            px(last!.style.getPropertyValue(side)) - (scroll + 400 - 60),
          ) <= 1,
          `${dir}: the end item rides the inline-end edge`,
        );
        const seen = el.getVisibleRange();
        h.check(
          seen.visibleStart === 201 &&
            seen.visibleEnd - seen.visibleStart === 5,
          `${dir}: the visible range leaves out the pinned sizes (${seen.visibleStart}-${seen.visibleEnd})`,
        );
        wrapper.remove();
      }
    },
  ),
  spec(
    'VIRT-A09-F16',
    'Vertical writing modes',
    'The physical axis comes from writingMode and axis, and the logical offset starts at the block start.',
    { ...base, orientation: 'vertical', height: 300 },
    async (h) => {
      const make = (writingMode: string, scrollAxis: string) =>
        h.fresh({
          ...base,
          writingMode,
          scrollAxis,
          items: nums(2000),
          height: 100,
          width: 400,
        });
      const vrl = await make('vertical-rl', 'block');
      h.check(
        vrl.orientation === 'horizontal',
        'vertical-rl block scrolls sideways',
      );
      h.check(vrl.resolvedDir === 'rtl', 'and runs from the right');
      h.check(
        vrl.getScrollOffset() === 0,
        'the offset starts at the block start',
      );
      await vrl.scrollToIndex(50, { align: 'start' });
      h.check(
        vrl.getScrollOffset() === 50 * 60,
        'alignment follows the block start',
      );
      await key(vrl, 'ArrowLeft');
      h.check(
        vrl.activeIndex > 0,
        'the arrow that points along the flow advances',
      );
      const inline = await make('vertical-rl', 'inline');
      h.check(inline.orientation === 'vertical', 'the inline axis is vertical');
      const lr = await make('vertical-lr', 'block');
      h.check(
        lr.orientation === 'horizontal',
        'vertical-lr also scrolls sideways',
      );
      const normal = await make('horizontal-tb', 'block');
      h.check(
        normal.orientation === 'vertical',
        'horizontal-tb block is vertical',
      );
    },
  ),
  spec(
    'VIRT-A09-F17',
    'Direction-agnostic scroll snapshot and restoration',
    'A snapshot is JSON with a logical anchor and restores in any direction.',
    { ...base },
    async (h) => {
      const { wrapper, el } = await inside(h, 'ltr', {
        ...base,
        items: nums(1000),
      });
      const done: unknown[] = [];
      el.addEventListener('war-restored', (e) =>
        done.push((e as CustomEvent).detail.accuracy),
      );
      await el.scrollToIndex(200, { align: 'start' });
      const snapshot = el.getSnapshot();
      const json = JSON.stringify(snapshot);
      h.check(
        !/scrollLeft/u.test(json) && JSON.parse(json).version === 2,
        'plain JSON with a version and no raw scrollLeft',
      );
      wrapper.setAttribute('dir', 'rtl');
      await wait(30);
      await el.scrollToOffset(0);
      el.restoreSnapshot(JSON.parse(json));
      await el.updateComplete;
      h.check(
        el.getVisibleRange().visibleStart === 200,
        'the anchor is back after a direction change',
      );
      h.check(
        done.length === 1 && done[0] === 'exact',
        'accuracy is reported once',
      );
      const old = el.restoreSnapshot({ version: 1, index: 5, offset: 0 });
      h.check(
        old.accuracy === 'rejected' && done.at(-1) === 'rejected',
        'an older version is rejected without throwing',
      );
      wrapper.remove();
    },
  ),
  spec(
    'VIRT-A09-F18',
    'Two-dimensional grid virtualization in RTL',
    'Column zero sits on the right and both axes stay windowed.',
    {
      layout: 'grid',
      itemCount: 100000,
      columnCount: 500,
      itemSize: 30,
      columnWidth: 80,
      height: 240,
      width: 400,
      label: 'Sheet',
    },
    async (h) => {
      const { wrapper, el } = await inside(h, 'rtl', {
        layout: 'grid',
        itemCount: 100000,
        columnCount: 500,
        itemSize: 30,
        columnWidth: 80,
        height: 240,
        width: 400,
        label: 'Sheet',
      });
      const cell = (r: number, c: number) =>
        root(el).querySelector<HTMLElement>(
          `[data-row="${r}"][data-col="${c}"]`,
        );
      h.check(
        !!cell(0, 0) && px(cell(0, 0)!.style.right) === 0,
        'cell (0,0) is at the right',
      );
      await el.scrollToCell(5000, 250, 'start');
      await el.updateComplete;
      const count = root(el).querySelectorAll('.cell').length;
      const visible = el.getVisibleCells();
      h.check(
        count <= (8 + 2 * 3 + 2) * (6 + 2 * 3 + 2),
        `windowed on both axes (${count} cells)`,
      );
      h.check(
        !!cell(5000, 250) &&
          visible.rowStart <= 5000 &&
          visible.colStart <= 250,
        'the target cell is mounted',
      );
      h.check(el.scrollPosition === 5000 * 30, 'rows align at the start');
      h.check(
        view(el).scrollLeft === -250 * 80,
        'columns align at the inline-start edge, with the negative model',
      );
      wrapper.remove();
    },
  ),
  spec(
    'VIRT-A09-F19',
    'Infinite loading at the logical end',
    'Thresholds are measured from the logical edges, and prepending keeps the anchor.',
    { ...base, infinite: true, hasMore: true, loadThreshold: 200 },
    async (h) => {
      const { wrapper, el } = await inside(h, 'rtl', {
        ...base,
        infinite: true,
        hasMore: true,
        loadThreshold: 200,
        loadThresholdUnit: 'px',
        items: nums(50),
      });
      const loads: unknown[] = [];
      el.addEventListener('war-loadmore', (e) =>
        loads.push((e as CustomEvent).detail),
      );
      await el.scrollToOffset(100);
      await wait(10);
      h.check(loads.length === 0, 'far from the logical end nothing loads');
      await el.scrollToOffset(el.getMaxScrollOffset() - 100);
      await wait(10);
      h.check(loads.length === 1, 'near the logical end it fires once');
      await el.scrollToOffset(el.getMaxScrollOffset() - 90);
      await wait(10);
      h.check(loads.length === 1, 'and not again until new items arrive');
      el.appendItems(nums(50).map((i) => 50 + i));
      await wait(10);
      await el.scrollToIndex(5, { align: 'start' });
      const index = el.getVisibleRange().visibleStart;
      el.prependItems(nums(10));
      await wait(20);
      await el.updateComplete;
      h.check(
        el.getVisibleRange().visibleStart === index + 10,
        'prepending keeps the same item first',
      );
      el.hasMore = true;
      el.loading = true;
      await el.updateComplete;
      h.check(
        root(el).querySelector('.state')?.getAttribute('data-edge') === 'end',
        'the loading state is drawn at the logical end',
      );
      wrapper.remove();
    },
  ),
  spec(
    'VIRT-A09-F20',
    'Scrollbar placement and gutter compensation',
    'The scrollbar side is reported in logical terms and the rail steps aside.',
    {
      ...base,
      orientation: 'vertical',
      height: 300,
      indexRailAlphabet: 'auto',
      scrollbarGutter: 'stable',
    },
    async (h) => {
      h.s.items = ['Ann', 'Bob', 'Cy'];
      await h.settle();
      const port = view(h.s);
      Object.defineProperty(port, 'offsetWidth', {
        value: 415,
        configurable: true,
      });
      Object.defineProperty(port, 'clientWidth', {
        value: 400,
        configurable: true,
      });
      h.check(
        port.style.getPropertyValue('scrollbar-gutter') === 'stable',
        'the gutter setting reaches the container',
      );
      const ltr = h.s.getViewportInsets();
      h.check(ltr.end === 15 && ltr.start === 0, 'ltr: the bar is at the end');
      const { wrapper, el } = await inside(h, 'rtl', {
        ...base,
        orientation: 'vertical',
        height: 300,
        indexRailAlphabet: 'auto',
        items: ['Ann', 'Bob'],
      });
      const p2 = view(el);
      Object.defineProperty(p2, 'offsetWidth', {
        value: 415,
        configurable: true,
      });
      Object.defineProperty(p2, 'clientWidth', {
        value: 400,
        configurable: true,
      });
      const rtl = el.getViewportInsets();
      h.check(
        rtl.start === 15 && rtl.end === 0,
        'rtl: the bar is at the start',
      );
      el.indexRailPosition = 'inline-start';
      await el.updateComplete;
      await el.updateComplete;
      h.check(
        el.style.getPropertyValue('--war-vs-rail-inset') === '15px',
        'a rail on the scrollbar side is moved off it',
      );
      el.indexRailPosition = 'inline-end';
      await el.updateComplete;
      await el.updateComplete;
      h.check(
        el.style.getPropertyValue('--war-vs-rail-inset') === '0px',
        'a rail on the other side is left where it is',
      );
      wrapper.remove();
    },
  ),
  spec(
    'VIRT-A09-F21',
    'Pseudo-locale and RTL stress mode',
    'Stress mode brackets and stretches built-in text, forces rtl and reports fallbacks and physical styles.',
    { ...base, orientation: 'vertical', height: 200, stressMode: 'off' },
    async (h) => {
      const warnings: { code: string }[] = [];
      h.s.addEventListener('war-i18nwarning', (e) =>
        warnings.push((e as CustomEvent).detail),
      );
      h.s.items = [];
      await h.settle();
      const shown = () =>
        root(h.s).querySelector('.state')?.textContent?.trim() ?? '';
      h.check(
        shown() === 'No data' && warnings.length === 0,
        'off: nothing happens',
      );
      h.s.stressMode = 'expand';
      h.s.stressFactor = 50;
      await h.settle();
      const text = shown();
      h.check(
        text.startsWith('[No data') &&
          text.endsWith(']') &&
          text.length >= 8 + 4,
        'text is bracketed and stretched by the factor',
      );
      h.check(
        warnings.some((w) => w.code === 'fallback'),
        'a message that falls back to English is reported',
      );
      h.check(h.s.resolvedDir === 'ltr', 'expand alone keeps the direction');
      h.s.stressMode = 'expand+rtl';
      await h.settle();
      h.check(h.s.resolvedDir === 'rtl', 'expand+rtl forces right to left');
      const bad = document.createElement('div');
      bad.style.left = '4px';
      bad.textContent = 'x';
      h.s.renderItem = () => bad as never;
      h.s.items = ['a'];
      await h.settle();
      h.check(
        warnings.some((w) => w.code === 'physical-style'),
        'a physical left or right in an item is reported',
      );
      h.s.stressMode = 'off';
      warnings.length = 0;
      h.s.items = [];
      await h.settle();
      h.check(
        shown() === 'No data' && warnings.length === 0,
        'switching it off restores the text and stops the reports',
      );
    },
  ),
];
