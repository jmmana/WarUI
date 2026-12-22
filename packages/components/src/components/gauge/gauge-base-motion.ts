import { EASINGS, PRESETS } from './gauge-defaults.js';
import type { PropertyValues } from 'lit';
import { groups } from './gauge-groups.js';
import type { WarGaugeLocaleDetail, WarGaugeOverflowDetail, WarGaugeRangeDetail, WarGaugeThresholdDetail } from './gauge-types.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { themes } from '@warlockcode/warui-themes';
import { getGaugeHost } from './gauge-host.js';
import { GaugeBaseValue } from './gauge-base-value.js';

/** Tweening, change detection and style application of the gauge. */
export abstract class GaugeBaseMotion extends GaugeBaseValue {
  private tween(target: number): void {
    const host = getGaugeHost(this);
    const view = this.ownerDocument.defaultView;
    host.stop();
    if (host.still || !view || host.dragStart !== undefined) {
      host.shown = target;
      host.velocity = 0;
      return;
    }
    const from = host.shown;
    let start: number | undefined;
    let last: number | undefined;
    const step = (time: number) => {
      start ??= time;
      if (host.animationEasing === 'spring') {
        const dt = Math.min(0.032, (time - (last ?? time - 16)) / 1000);
        last = time;
        host.velocity +=
          (host.springStiffness * (target - host.shown) -
            host.springDamping * host.velocity) *
          dt;
        host.shown += host.velocity * dt;
        const span = host.domain.max - host.domain.min;
        if (
          Math.abs(target - host.shown) < span / 2000 &&
          Math.abs(host.velocity) < span / 200
        ) {
          host.shown = target;
          host.velocity = 0;
          host.frame = 0;
          return;
        }
      } else {
        const t = Math.min(1, (time - start) / host.animationDuration);
        host.shown = from + (target - from) * EASINGS[host.animationEasing](t);
        if (t >= 1) {
          host.frame = 0;
          return;
        }
      }
      host.frame = view.requestAnimationFrame(step);
    };
    host.frame = view.requestAnimationFrame(step);
  }


  protected override willUpdate(changed: PropertyValues): void {
    const host = getGaugeHost(this);
    if (!this.hasUpdated) {
      // Remember what the author set, so a preset never overrides it.
      const keys = Object.keys(PRESETS[host.preset!] ?? {}).filter((key) =>
        this.hasAttribute(key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)),
      );
      host.presetKeys = `,${keys.join(',')},`;
      if (host.value === null && host.defaultValue !== null)
        host.value = host.defaultValue;
      else if (host.defaultValue === null) host.defaultValue = host.value;
      host.shown = host.animateOnMount
        ? host.domain.min
        : host.limit(host.value ?? host.domain.min);
    }
    if (changed.has('syncGroup')) host.joinGroup();
    else if (host.syncGroup && (changed.has('min') || changed.has('max')))
      for (const member of groups.get(host.syncGroup) ?? [])
        if (member !== host) member.requestUpdate();
    if (
      (changed.has('value') || changed.has('min') || changed.has('max')) &&
      host.value !== null
    ) {
      const target = host.limit(host.value);
      if (this.hasUpdated || host.animateOnMount) this.tween(target);
      if (host.showPeak && (host.peak === null || target >= host.peak))
        this.holdPeak(target);
    }
  }


  private holdPeak(value: number): void {
    const host = getGaugeHost(this);
    host.peak = value;
    clearTimeout(host.peakTimer);
    if (!(host.peakHoldDuration > 0)) return;
    const decay = () => {
      const floor = host.value ?? host.domain.min;
      if (host.peak === null || host.peak <= floor) return;
      // Without a decay rate the peak simply drops after the hold.
      host.peak =
        host.peakDecayRate > 0
          ? Math.max(floor, host.peak - host.peakDecayRate / 10)
          : floor;
      host.peakTimer = setTimeout(decay, 100);
    };
    host.peakTimer = setTimeout(decay, host.peakHoldDuration);
  }


  protected override updated(changed: PropertyValues): void {
    const host = getGaugeHost(this);
    this.applyStyles();
    host.syncForm();
    if (changed.has('value')) this.valueChanged();
    this.setAttribute(
      'data-war-state',
      host.error
        ? 'error'
        : host.loading
          ? 'loading'
          : host.value === null
            ? 'empty'
            : 'ready',
    );
    if (host.value === null) {
      this.removeAttribute('data-war-percent');
      this.removeAttribute('data-war-range');
    } else {
      this.setAttribute(
        'data-war-percent',
        String(Math.round(host.ratio(host.value) * 100)),
      );
      this.setAttribute(
        'data-war-range',
        host.rangeOf(host.value)?.label ?? '',
      );
    }
    for (const swatch of this.renderRoot.querySelectorAll<HTMLElement>(
      '[part="swatch"]',
    ))
      swatch.style.setProperty('background', swatch.dataset['color']!);
    for (const badge of this.renderRoot.querySelectorAll<HTMLElement>(
      '[data-tone]',
    ))
      badge.style.setProperty(
        '--_badge',
        `var(--war-color-${badge.dataset['tone']})`,
      );
    host.fit();
    host.renderCanvas();
    const locale = `${host.resolvedLocale} ${this.direction}`;
    if (host.lastLocale && locale !== host.lastLocale)
      this.emit<WarGaugeLocaleDetail>('locale-change', {
        locale: host.resolvedLocale,
        direction: this.direction,
      });
    host.lastLocale = locale;
  }


  private localeChanged(): void {
    this.requestUpdate();
  }


  private valueChanged(): void {
    const host = getGaugeHost(this);
    const value = host.value;
    const previous = host.lastValue;
    host.lastValue = value;
    if (value === null) return;
    const { min, max } = host.domain;
    if (value > max || value < min)
      this.emit<WarGaugeOverflowDetail>('out-of-range', {
        value,
        bound: value > max ? 'max' : 'min',
      });
    const index = (host.ranges ?? []).indexOf(host.rangeOf(value)!);
    if (host.rangeIndex !== undefined && index !== host.rangeIndex) {
      const range = host.ranges?.[index] ?? null;
      this.emit<WarGaugeRangeDetail>('range-change', {
        value,
        range,
        previous: host.ranges?.[host.rangeIndex] ?? null,
      });
      if (host.announceThresholds) this.queue(host.spoken());
    }
    host.rangeIndex = index;
    if (previous === null) return;
    for (const threshold of host.thresholds ?? []) {
      const up = previous < threshold && value >= threshold;
      if (up || (previous >= threshold && value < threshold)) {
        this.emit<WarGaugeThresholdDetail>('threshold-crossed', {
          value,
          threshold,
          direction: up ? 'up' : 'down',
        });
        if (host.announceThresholds) this.queue(host.spoken());
      }
    }
  }


  /** Announces at most once per cooldown, keeping the latest message. */
  private queue(message: string): void {
    const host = getGaugeHost(this);
    clearTimeout(host.announceTimer);
    const wait = host.lastAnnounced + host.announceCooldown - performance.now();
    const say = () => {
      host.lastAnnounced = performance.now();
      host.announcement = message;
    };
    if (wait <= 0 || !host.lastAnnounced) say();
    else host.announceTimer = setTimeout(say, wait);
  }


  private applyStyles(): void {
    const host = getGaugeHost(this);
    const set = (name: string, value: string) => {
      if (value) this.style.setProperty(name, value);
      else this.style.removeProperty(name);
    };
    const size = host.size ?? WarUIConfig.get().gauge?.size;
    if (typeof size === 'string' && /^[a-z]/.test(size))
      this.setAttribute('data-size', size);
    else this.removeAttribute('data-size');
    if (size !== undefined && Number(size) > 0)
      set('--war-gauge-size', `${Number(size)}px`);
    set('min-inline-size', host.minSize ? `${host.minSize}px` : '');
    set('max-inline-size', host.maxSize ? `${host.maxSize}px` : '');
    set(
      '--war-gauge-hit-slop',
      host.touchHitSlop ? `${host.touchHitSlop}px` : '',
    );
    if (host.option('type') === 'linear')
      this.setAttribute('data-linear', host.orientation);
    else this.removeAttribute('data-linear');
    this.toggleAttribute('data-interactive', host.interactive);
    for (const name of host.themed) this.style.removeProperty(name);
    host.themed = [];
    const theme =
      host.theme === 'auto' ? WarUIConfig.get().gauge?.theme : host.theme;
    if (theme === 'light' || theme === 'dark') {
      for (const [key, value] of Object.entries(
        themes[theme] as Record<string, string>,
      )) {
        this.style.setProperty(`--war-color-${key}`, value);
        host.themed.push(`--war-color-${key}`);
      }
      this.style.setProperty('background', 'var(--war-color-surface)');
      host.themed.push('background');
    }
  }
}
