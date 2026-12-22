import { parseShortcuts } from './paging.js';
import { type MessageValues, formatMessage } from '@warlockcode/warui-core';
import { dataPagerMessage, pseudoLocalizeDataPager, formatDataPagerNumber } from './data-pager-i18n.js';
import { getDataPagerHost } from './data-pager-host.js';
import { DataPagerBaseState } from './data-pager-base-state.js';

/** Accessible names, descriptions, key map and messages of the data pager. */
export abstract class DataPagerBaseDescription extends DataPagerBaseState {
  /** Name of the navigation landmark. */
  get accessibleName(): string {
    const host = getDataPagerHost(this);
    return (
      host.referenced(host.labelledBy) ||
      host.ariaLabelText?.trim() ||
      host.label.trim() ||
      this.text('pagerLabel')
    );
  }


  /** Pages and page size, plus any `aria-describedby` text. */
  get accessibleDescription(): string {
    const host = getDataPagerHost(this);
    const state = host.state;
    const base =
      state.pageCount === undefined
        ? this.text('pagerTotalUnknown')
        : this.text('pagerDescription', {
            count: host.num(state.pageCount),
            size:
              state.pageSize === 0
                ? this.text('pagerAll')
                : host.num(state.pageSize),
          });
    return [base, host.referenced(host.describedBy)].filter(Boolean).join('. ');
  }


  /**
   * Text alternative of what the pager shows.
   * @exception sync-public-contract Synchronous element member; callers: data-pager-base-change.ts, data-pager-base-render.ts.
   */
  describe(): string {
    const host = getDataPagerHost(this);
    const state = host.state;
    const parts = [host.pageText(state), this.accessibleDescription];
    if (state.range && state.total)
      parts.push(
        this.text('pagerSummary', {
          first: host.num(state.range.first),
          last: host.num(state.range.last),
          total: host.num(state.total),
        }),
      );
    return parts.join('. ');
  }


  /**
   * What the last page change did; empty before any change.
   * @exception sync-public-contract Synchronous element member; callers: data-pager-base-description.ts, war-data-pager-a05.test.ts.
   */
  get changeSummary(): string {
    const host = getDataPagerHost(this);
    return host.changes
      ? this.text('pagerChanged', {
          from: host.num(host.changes.from),
          to: host.num(host.changes.to),
        })
      : '';
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: war-data-pager-a05.test.ts.
   */
  describeChanges(): string {
    return this.changeSummary;
  }


  /**
   * Keys that act on the pager: native keys plus the configured shortcuts.
   * @exception sync-public-contract Synchronous element member; callers: war-data-pager-a05.test.ts.
   */
  get keymap(): { key: string; action: string }[] {
    const host = getDataPagerHost(this);
    const native = [
      { key: 'Tab', action: 'move' },
      { key: 'Enter', action: 'activate' },
      { key: 'Space', action: 'activate' },
    ];
    if (host.shortcuts === undefined) return native;
    return [
      ...native,
      ...parseShortcuts(host.shortcuts).map((k) => ({
        key: [
          k.ctrl && 'Ctrl',
          k.alt && 'Alt',
          k.shift && 'Shift',
          k.meta && 'Meta',
          k.key,
        ]
          .filter(Boolean)
          .join('+'),
        action: k.action,
      })),
    ];
  }


  /**
   * Every pointer action and its keyboard path.
   * @exception sync-public-contract Synchronous element member; callers: war-data-pager-a05.test.ts.
   */
  get keyboardAlternatives(): { control: string; keys: string }[] {
    return Array.from(
      this.shadowRoot?.querySelectorAll('button, select, input') ?? [],
      (el) => ({
        control: el.getAttribute('part') ?? el.localName,
        keys:
          el.localName === 'button' ? 'Tab, Enter or Space' : 'Tab, arrow keys',
      }),
    );
  }


  /** Focuses the current page button, or the first enabled control. */
  override focus(options?: FocusOptions): void {
    const root = this.shadowRoot;
    const target =
      root?.querySelector<HTMLElement>('button[aria-current="page"]') ??
      root?.querySelector<HTMLElement>('button:not([disabled]), select, input');
    if (target) target.focus(options);
    else super.focus(options);
  }


  // --- text and formats ----------------------------------------------------

  /** Translated message, preferring the `messages` override, with its values filled in. */
  private text(key: string, values?: MessageValues): string {
    const host = getDataPagerHost(this);
    const locale = host.i18n.locale;
    const custom = host.messages?.[key] ?? dataPagerMessage(locale, key);
    const out =
      custom === undefined
        ? host.i18n.message(key, values)
        : formatMessage(custom, locale, values);
    return host.pseudoLocale ? pseudoLocalizeDataPager(out) : out;
  }


  /**
   * @exception sync-public-contract Synchronous element member; callers: war-data-pager-a07.test.ts.
   */
  setMessages(messages: Record<string, string>): void {
    const host = getDataPagerHost(this);
    host.messages = { ...host.messages, ...messages };
  }


  private totalText(total: number): string {
    const host = getDataPagerHost(this);
    return formatDataPagerNumber(total, host.i18n.locale, {
      numberingSystem: host.numberingSystem,
      currency: host.currency,
      unit: host.unit,
      abbreviate: host.abbreviate,
    });
  }
}
