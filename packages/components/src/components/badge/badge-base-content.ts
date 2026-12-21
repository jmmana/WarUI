import { clamp } from '../../base/variants.js';
import { MAX_CHARS_LIMIT, DEFAULT_MAX_CHARS, ELLIPSIS, POP_MS } from './badge-constants.js';
import type { ContentInfo, WarBadgeTrend, WarBadgeChangeDetail } from './badge-types.js';
import { truncate, parseCount, formatCount } from './badge-count.js';
import { isInvalidCount } from './reliability.js';
import { getBadgeHost } from './badge-host.js';
import { BadgeBaseLocale } from './badge-base-locale.js';

/** Content resolution and change reporting of the badge. */
export abstract class BadgeBaseContent extends BadgeBaseLocale {
  private cornerText(corner: string): string {
    const host = getBadgeHost(this);
    return host.t(
      `badgeCorner${corner
        .split('-')
        .map((part) => `${part[0]?.toUpperCase()}${part.slice(1)}`)
        .join('')}`,
    );
  }
  private get maxCharsValue(): number {
    const host = getBadgeHost(this);
    return clamp(
      Math.trunc(Number(host.maxChars)),
      1,
      MAX_CHARS_LIMIT,
      DEFAULT_MAX_CHARS,
    );
  }
  /** Display and full form of the count, formatted, capped and truncated. */
  /** What the badge shows: invalid and empty data show their own content when it is set. */
  private get content(): ContentInfo {
    const host = getBadgeHost(this);
    const base = this.baseContent;
    const max = this.maxCharsValue;
    if (this.isInvalid && host.invalidContent.trim() !== '') {
      const text = host.invalidContent.trim();
      return { display: truncate(text, max), full: text, count: undefined };
    }
    if (
      base.display === '' &&
      host.emptyText.trim() !== '' &&
      this.hasNoContent
    ) {
      const text = host.emptyText.trim();
      return { display: truncate(text, max), full: text, count: undefined };
    }
    return base;
  }
  /** The exact count, spoken next to a summarised one. */
  private get summarisedExact(): string | undefined {
    const host = getBadgeHost(this);
    const n = this.baseContent.count;
    return host.maxPoints > 0 && n !== undefined && n > host.maxPoints
      ? host.digits(String(n))
      : undefined;
  }
  /** True when no text, icon, status or dot gives the badge content. */
  private get hasNoContent(): boolean {
    const host = getBadgeHost(this);
    return (
      !host.dot &&
      !host.isAsync &&
      !host.slottedText &&
      !host.text.trim() &&
      !host.statusName &&
      host.icon === '' &&
      !host.slottedIcon
    );
  }
  /** True when the data cannot be shown as given (NaN, negative, text). */
  private get isInvalid(): boolean {
    const host = getBadgeHost(this);
    if (host.isAsync) return false;
    if (typeof host.value === 'number' && Number.isNaN(host.value)) return true;
    return host.count != null && isInvalidCount(host.count);
  }
  /** Content of a badge fed by an async source while it loads or fails; undefined otherwise. */
  private asyncContent(maxChars: number): ContentInfo | undefined {
    const host = getBadgeHost(this);
    if (host.isAsync) {
      if (host.asyncStatus === 'loading')
        return { display: ELLIPSIS, full: ELLIPSIS, count: undefined };
      if (host.asyncStatus === 'error') {
        const fallback = String(host.fallback ?? '');
        return {
          display: truncate(fallback, maxChars),
          full: fallback,
          count: undefined,
        };
      }
    }
    return undefined;
  }
  private get baseContent(): ContentInfo {
    const host = getBadgeHost(this);
    const maxChars = this.maxCharsValue;
    const none: ContentInfo = { display: '', full: '', count: undefined };
    const spokenOf = (n: number): string | undefined => {
      const spoken = host.measured
        ? host.measure(n, true)
        : host.digits(String(n));
      return spoken !== String(n) ? spoken : undefined;
    };
    const asyncInfo = this.asyncContent(maxChars);
    if (asyncInfo) return asyncInfo;
    if (host.value != null && !host.isAsync) {
      const n = host.value;
      const shown = host.overflow
        ? `${host.measured ? host.shownCount(host.max) : host.digits(String(host.max))}+`
        : host.shownCount(n);
      return {
        display: truncate(shown, maxChars),
        full: String(n),
        count: n,
        spoken: spokenOf(n),
      };
    }
    if (typeof host.text === 'string' && host.text.trim() !== '') return none;
    const n = parseCount(host.isAsync ? host.resolved : host.count);
    if (n === undefined || (n === 0 && !host.showZero)) {
      const when = n === undefined && !host.isAsync ? host.dateText(false) : '';
      return when
        ? {
            display: when,
            full: when,
            count: undefined,
            spoken: host.dateText(true),
          }
        : none;
    }
    return {
      display: truncate(host.shownCount(n), maxChars),
      full: String(n),
      count: n,
      spoken: spokenOf(n),
    };
  }
  private get suffixText(): string {
    const host = getBadgeHost(this);
    const suffix =
      typeof host.suffix === 'string' ? host.suffix.trim().slice(0, 8) : '';
    return suffix !== '' && this.content.display !== '' ? suffix : '';
  }
  private get deltaInfo():
    { trend: WarBadgeTrend; text: string; label: string } | undefined {
    const host = getBadgeHost(this);
    let value: number | undefined;
    if (host.delta === 'auto') value = host.autoDelta;
    else if (
      host.delta !== undefined &&
      host.delta !== null &&
      host.delta !== ''
    ) {
      const n = Number(host.delta);
      value = Number.isFinite(n) ? Math.trunc(n) : undefined;
    }
    if (value === undefined) return undefined;
    const trend: WarBadgeTrend = value > 0 ? 'up' : value < 0 ? 'down' : 'flat';
    const size = truncate(
      host.digits(
        formatCount(Math.min(Math.abs(value), Number.MAX_SAFE_INTEGER), {
          max: host.max,
          locale: host.language,
          format: host.format === 'locale' ? 'locale' : 'compact',
        }),
      ),
      this.maxCharsValue,
    );
    const text =
      trend === 'up' ? `▲ +${size}` : trend === 'down' ? `▼ −${size}` : '▬ 0';
    const label =
      trend === 'flat'
        ? host.t('badgeDeltaNone')
        : host.t(trend === 'up' ? 'badgeDeltaUp' : 'badgeDeltaDown', { size });
    return { trend, text, label };
  }
  /** True when the content features (count, dot, delta, async value) are in use. */
  private get contentActive(): boolean {
    const host = getBadgeHost(this);
    return (
      host.dot ||
      host.isAsync ||
      host.count != null ||
      host.dateValue !== undefined ||
      this.deltaInfo !== undefined
    );
  }
  private get reducedMotion(): boolean {
    return (
      this.ownerDocument.defaultView?.matchMedia?.(
        '(prefers-reduced-motion: reduce)',
      ).matches === true
    );
  }
  /** Mirrors the content state on the host: hidden, busy, role and accessible name. */
  private syncContent(): void {
    const host = getBadgeHost(this);
    const current = host.isAsync
      ? parseCount(host.resolved)
      : parseCount(host.value ?? host.count);
    if (current !== host.lastCount) {
      if (current !== undefined && host.lastCount !== undefined)
        host.autoDelta = current - host.lastCount;
      host.lastCount = current;
    }
    const hidden =
      host.hideWhenEmpty &&
      host.isEmpty &&
      !host.dot &&
      this.deltaInfo === undefined;
    this.toggleAttribute('data-hidden', hidden);
    if (host.isAsync && host.asyncStatus === 'loading')
      this.setAttribute('aria-busy', 'true');
    else if (!host.loading) this.removeAttribute('aria-busy');
    const active = this.contentActive;
    if (active && !this.hasAttribute('role')) {
      this.setAttribute('role', 'status');
      host.ownRole = true;
    } else if (!active && host.ownRole) {
      this.removeAttribute('role');
      host.ownRole = false;
    }
    const info = this.content;
    const delta = this.deltaInfo;
    const name = [
      host.dot && info.display === ''
        ? host.labelText || host.t('badgeNew')
        : host.labelText,
      info.display === ''
        ? ''
        : `${info.spoken ?? info.full}${this.suffixText}`,
      delta?.label ?? '',
    ]
      .filter((part) => part)
      .join(' ');
    if (active && name && !hidden) this.setAttribute('aria-label', name);
    else if (this.contentLabelSet) this.removeAttribute('aria-label');
    this.contentLabelSet = active && name !== '' && !hidden;
  }
  private contentLabelSet = false;
  /** Reports a changed displayed count and plays the pop animation. */
  private reportContentChange(): void {
    const host = getBadgeHost(this);
    if (host.value != null) {
      host.lastSignature = undefined;
      return;
    }
    const info = this.content;
    const signature = `${info.display}|${this.deltaInfo?.text ?? ''}`;
    if (host.lastSignature !== undefined && signature !== host.lastSignature) {
      host.emit<WarBadgeChangeDetail>('change', {
        value: info.count ?? 0,
        previous: host.reportedCount ?? 0,
        reason: 'display',
        count: info.count,
        display: info.display,
        full: info.full,
      });
      this.pop();
    }
    host.lastSignature = signature;
    host.reportedCount = info.count;
  }
  /** Plays the pop once; changes that arrive while it runs are coalesced into it. */
  private pop(): void {
    const host = getBadgeHost(this);
    if (!host.animateChanges || this.reducedMotion) return;
    if (host.popTimer !== undefined) return;
    this.setAttribute('data-pop', '');
    host.popTimer = host.later(() => {
      host.popTimer = undefined;
      this.removeAttribute('data-pop');
    }, POP_MS);
  }
}
