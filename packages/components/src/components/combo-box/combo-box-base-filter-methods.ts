import { MultiValueModel } from '@warlockcode/warui-core/listbox/multi-value-model';
import { type AsyncSourceOptions } from '@warlockcode/warui-core/listbox/async-source';
import { type OptionItem } from '@warlockcode/warui-core/listbox/options';
import { formatFoldedText } from './combo-box-values.js';
import { ComboBoxUpdateMethods } from './combo-box-base-update-methods.js';

/** Matching, ordering and filtering of the options. */
export abstract class ComboBoxFilterMethods extends ComboBoxUpdateMethods {
  protected abstract treeResults(query: string): readonly OptionItem<unknown>[];
  protected abstract lastQuery: string | undefined;
  protected abstract completion: string | undefined;
  protected abstract multi: MultiValueModel<unknown> | undefined;

  protected override sourceOptionsOverride(): Partial<
    AsyncSourceOptions<unknown>
  > {
    const load = this.dataSource;
    const prepare = this.prepareRequest;
    return {
      ...this.sourceOptions,
      ...(this.sourceParams === undefined ? {} : { params: this.sourceParams }),
      ...(prepare && load
        ? {
            dataSource: (context) => load({ ...context, ...prepare(context) }),
          }
        : {}),
    };
  }

  protected override filterOptions(
    query: string,
  ): readonly OptionItem<unknown>[] {
    if (!this.pipeline.length) return this.filterCore(query);
    const ctx = this.through('filter', query, undefined, (c) => {
      c.result = this.filterCore(query);
    });
    return (
      (ctx.result as readonly OptionItem<unknown>[] | undefined) ??
      this.optionModel.options
    );
  }

  protected filterCore(query: string): readonly OptionItem<unknown>[] {
    if (this.treeMode) return this.treeResults(query);
    if (query && !this.emit('filtering', { query }, { cancelable: true }))
      return this.optionModel.options;
    if (this.inlineComplete) this.complete(query);
    const found = this.order(this.matching(query), query);
    const max = Math.floor(this.maxResults);
    return max > 0 ? found.slice(0, max) : found;
  }

  protected complete(query: string): void {
    if (!query || query.length <= (this.lastQuery?.length ?? 0)) {
      this.lastQuery = query;
      return;
    }
    this.lastQuery = query;
    const hit = this.optionModel.options.find((o) =>
      o.label.toLowerCase().startsWith(query.toLowerCase()),
    );
    if (hit) this.completion = query + hit.label.slice(query.length);
  }

  protected order(
    found: readonly OptionItem<unknown>[],
    query: string,
  ): readonly OptionItem<unknown>[] {
    if (!this.sort) return found;
    const locale = this.intlLocale();
    const collator = new Intl.Collator(locale, {
      numeric: true,
    });
    const needle = query.trim().toLocaleLowerCase(locale);
    const rank = (o: OptionItem<unknown>) => {
      const label = o.label.toLocaleLowerCase(locale);
      if (!needle) return 0;
      if (label === needle) return 0;
      if (label.startsWith(needle)) return 1;
      return label.includes(` ${needle}`) ? 2 : 3;
    };
    return [...found].sort((a, b) =>
      this.sort === 'relevance'
        ? rank(a) - rank(b) || collator.compare(a.label, b.label)
        : (this.sort === 'desc' ? -1 : 1) * collator.compare(a.label, b.label),
    );
  }

  /** Matching that follows the locale: case folding, NFKC and word breaks. */
  protected localMatch(query: string): readonly OptionItem<unknown>[] {
    const locale = this.intlLocale();
    const clean = (value: string) => {
      const folded = value.normalize('NFKC');
      const base = this.ignoreDiacritics
        ? folded.normalize('NFD').replace(/\p{M}/gu, '')
        : folded;
      return this.caseSensitive ? base : base.toLocaleLowerCase(locale);
    };
    const needle = clean(query);
    const mode = this.filterMode;
    const words =
      mode === 'wordStart' && typeof Intl.Segmenter === 'function'
        ? new Intl.Segmenter(locale, { granularity: 'word' })
        : undefined;
    return this.optionModel.options.filter((option) => {
      const label = clean(option.label);
      if (words)
        return [...words.segment(label)].some(
          (s) => s.isWordLike && label.slice(s.index).startsWith(needle),
        );
      const at = label.indexOf(needle);
      const hit = mode === 'startsWith' ? at === 0 : at >= 0;
      if (hit && label.length === option.label.length)
        this.matchRanges.set(option.id, [[at, at + needle.length]]);
      return hit;
    });
  }

  protected matching(query: string): readonly OptionItem<unknown>[] {
    const all = this.optionModel.options;
    if (this.dataSource || this.filterMode === 'none') return all;
    const text = this.scheduledQuery(query).trim();
    if (this.fastActive) return this.fastMatch(text);
    if (this.filterPredicate) {
      const keep = this.filterPredicate;
      return text ? all.filter((o) => keep(this.rawOf(o), text)) : all;
    }
    if (this.locale && text && this.filterMode !== 'fuzzy')
      return this.localMatch(text);
    const own = this.filterMode === 'startsWith' || this.caseSensitive;
    if (!own || !text) return super.filterOptions(text);
    const plain = this.ignoreDiacritics;
    const needle = formatFoldedText(text, this.caseSensitive, plain);
    return all.filter((option) => {
      const label = formatFoldedText(option.label, this.caseSensitive, plain);
      const at =
        this.filterMode === 'startsWith'
          ? label.startsWith(needle)
            ? 0
            : -1
          : label.indexOf(needle);
      if (at >= 0 && label.length === option.label.length)
        this.matchRanges.set(option.id, [[at, at + needle.length]]);
      return at >= 0;
    });
  }

  protected rawOf(option: OptionItem<unknown>): unknown {
    return this.options[this.optionModel.options.indexOf(option)];
  }

  protected override isSelected(option: OptionItem<unknown>): boolean {
    if (!this.multiple) return super.isSelected(option);
    return this.multi?.has(this.optionModel.committedOf(option)) ?? false;
  }
}
