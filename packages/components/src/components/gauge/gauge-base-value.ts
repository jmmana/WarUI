import { PRESETS } from './gauge-defaults.js';
import { type WarGaugeDomain, finite, clamp, toRatio } from './gauge-core.js';
import { groups } from './gauge-groups.js';
import type { WarGaugeRange } from './gauge-types.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { closestAttribute } from '../../base/locale-watch.js';
import { type WarGaugeMessages, warGaugeLocales } from './gauge-messages.js';
import { formatter } from './gauge-format.js';
import { devWarn, WarUITestMode } from '../../base/dev-warn.js';
import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseApi } from './gauge-base-api.js';

/** Domain, ratio, locale, text and value tweening of the gauge. */
export abstract class GaugeBaseValue extends GaugeBaseApi {
  /* ---------- values ---------- */

  private option<K extends keyof this>(key: K): this[K] {
    const host = getGaugeHost(this);
    const preset = host.preset ? PRESETS[host.preset] : undefined;
    const name = key as string;
    return preset && name in preset && !host.presetKeys.includes(`,${name},`)
      ? (preset[name] as this[K])
      : this[key];
  }


  private get domain(): WarGaugeDomain {
    const host = getGaugeHost(this);
    let min = finite(host.min, 0);
    let max = finite(host.max, 100);
    if (host.syncGroup)
      for (const member of groups.get(host.syncGroup) ?? []) {
        min = Math.min(min, finite(member.min, 0));
        max = Math.max(max, finite(member.max, 100));
      }
    if (max <= min) max = min + 1;
    return {
      min,
      max,
      scale: host.scale,
      logBase: host.logBase,
      scaleFn: host.scaleFn,
      invertScaleFn: host.invertScaleFn,
    };
  }


  private limit(value: number): number {
    const host = getGaugeHost(this);
    const { min, max } = this.domain;
    const safe = finite(value, min);
    return host.clamp ? clamp(safe, min, max) : safe;
  }


  private ratio(value: number): number {
    return clamp(finite(toRatio(value, this.domain), 0), 0, 1);
  }


  private rangeOf(value: number): WarGaugeRange | undefined {
    const host = getGaugeHost(this);
    return (host.ranges ?? []).find(
      (r, i, all) =>
        value >= r.start &&
        (value < r.end || (i === all.length - 1 && value <= r.end)),
    );
  }


  private get resolvedLocale(): string {
    const host = getGaugeHost(this);
    return (
      host.locale ||
      WarUIConfig.get().locale ||
      closestAttribute(this, 'lang') ||
      'en'
    );
  }


  private get text(): WarGaugeMessages {
    const host = getGaugeHost(this);
    const locale = this.resolvedLocale.toLowerCase();
    return {
      ...warGaugeLocales['en']!,
      ...(warGaugeLocales[locale] ?? warGaugeLocales[locale.split('-')[0]!]),
      ...WarUIConfig.get().i18n,
      ...host.messages,
    };
  }


  private format(value: number, extra: Intl.NumberFormatOptions = {}) {
    const host = getGaugeHost(this);
    const system = host.numberingSystem ? `-u-nu-${host.numberingSystem}` : '';
    return formatter(this.resolvedLocale + system, {
      maximumFractionDigits: host.decimals ?? 1,
      ...(host.decimals === undefined
        ? {}
        : { minimumFractionDigits: host.decimals }),
      ...extra,
    }).format(value);
  }


  /** The formatted readout of `value`, without the free-text unit. */
  private valueText(value = getGaugeHost(this).value ?? 0): string {
    const host = getGaugeHost(this);
    if (host.valueFormatter) {
      try {
        return String(host.valueFormatter(value));
      } catch (error) {
        devWarn('war-gauge', `valueFormatter threw: ${String(error)}`);
      }
    }
    if (host.valueMode === 'percent')
      return this.format(toRatio(value, this.domain), {
        style: 'percent',
      });
    if (host.siPrefix && Math.abs(value) >= 1000) {
      const tier = Math.min(4, Math.floor(Math.log10(Math.abs(value)) / 3));
      return `${this.format(value / 1000 ** tier)} ${'kMGT'[tier - 1]}`;
    }
    return this.format(value, {
      ...(host.notation === 'compact'
        ? { notation: 'compact', compactDisplay: host.compactDisplay }
        : {}),
      ...(host.ecmaUnit
        ? {
            style: 'unit',
            unit: host.ecmaUnit,
            unitDisplay: host.unitDisplay,
          }
        : {}),
      ...host.formatOptions,
    });
  }


  private spoken(): string {
    const host = getGaugeHost(this);
    if (host.ariaValueText) return host.ariaValueText;
    if (host.value === null) return this.text.emptyText;
    const range = this.rangeOf(host.value);
    const { min, max } = this.domain;
    return [
      [this.valueText(), host.unit].filter(Boolean).join(' '),
      range?.label ? `${this.text.rangePrefix} ${range.label}` : '',
      host.value > max ? this.text.aboveMax : '',
      host.value < min ? this.text.belowMin : '',
    ]
      .filter(Boolean)
      .join(', ');
  }


  /* ---------- animation ---------- */

  private get still(): boolean {
    const host = getGaugeHost(this);
    const respect =
      WarUIConfig.get().respectReducedMotion ?? host.respectReducedMotion;
    return (
      !host.animated ||
      !this.isConnected ||
      WarUITestMode.instantTransitions ||
      (host.pauseOffscreen && host.offscreen) ||
      (host.pauseWhenHidden && this.ownerDocument.hidden) ||
      (respect &&
        !!this.ownerDocument.defaultView?.matchMedia?.(
          '(prefers-reduced-motion: reduce)',
        ).matches)
    );
  }


  private stop(): void {
    const host = getGaugeHost(this);
    if (host.frame)
      this.ownerDocument.defaultView?.cancelAnimationFrame(host.frame);
    host.frame = 0;
  }
}
