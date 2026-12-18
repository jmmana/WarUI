import { themes } from '@warlockcode/warui-themes';
import type * as Interact from './features/interact.js';
import { html, nothing, svg, type PropertyValues } from 'lit';
import { guard } from 'lit/directives/guard.js';
import { devWarn, WarUITestMode } from '../../base/dev-warn.js';
import { closestAttribute, watchLocale } from '../../base/locale-watch.js';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { clamp, finite, snap, toRatio, type WarGaugeDomain, type WarGaugeScale } from './gauge-core.js';
import { warGaugeLocales, type WarGaugeMessages } from './gauge-messages.js';
import { gaugeGeometry, type WarGaugeGeometry, type WarGaugeShape } from './gauge-geometry.js';
import { paintGauge, resolveGaugeColors, type WarGaugePrimitive } from './gauge-canvas.js';
import { gaugeStyles } from './gauge-styles.js';
import { defineFeatures } from '../../base/features.js';
import { missingShapes, emptyGeometry } from './gauge-shapes.js';
import { defaultTrue, PRESETS, EASINGS } from './gauge-defaults.js';
import { formatters, formatter } from './gauge-format.js';
import { groups } from './gauge-groups.js';
import type {
  WarGaugeType,
  WarGaugeRenderer,
  WarGaugeVariant,
  WarGaugePreset,
  WarGaugeCap,
  WarGaugeSize,
  WarGaugeNeedle,
  WarGaugeEasing,
  WarGaugeColor,
  WarGaugeTheme,
  WarGaugePattern,
  WarGaugeRange,
  WarGaugeRing,
  WarGaugeStop,
  WarGaugeMarker,
  WarGaugeValueDetail,
  WarGaugeRangeDetail,
  WarGaugeThresholdDetail,
  WarGaugeOverflowDetail,
  WarGaugeLocaleDetail,
} from './gauge-types.js';
export type {
  WarGaugeType,
  WarGaugeRenderer,
  WarGaugeVariant,
  WarGaugePreset,
  WarGaugeCap,
  WarGaugeSize,
  WarGaugeNeedle,
  WarGaugeEasing,
  WarGaugeColor,
  WarGaugeTheme,
  WarGaugePattern,
  WarGaugeRange,
  WarGaugeRing,
  WarGaugeStop,
  WarGaugeMarker,
  WarGaugeValueDetail,
  WarGaugeRangeDetail,
  WarGaugeThresholdDetail,
  WarGaugeOverflowDetail,
  WarGaugeLocaleDetail,
} from './gauge-types.js';
export { GAUGE_CANVAS_THRESHOLD } from './gauge-types.js';

let resizer: ResizeObserver | undefined;
const resized = new Map<Element, GaugeHost>();
let ids = 0;

import { getGaugeHost, type GaugeHost } from './gauge-host.js';
import { GaugeBaseScaleProperties } from './gauge-base-scale-properties.js';

/**
 * Radial and linear gauge with ranges, ticks, needles, readouts, animation,
 * optional slider interaction and form association.
 * @tag war-gauge
 *
 * @slot center - Content inside the dial.
 * @slot value - Replaces the value readout.
 * @slot defs - SVG definitions referenced by `fill-url` and `track-url`.
 * @slot tooltip - Extra tooltip content.
 * @csspart base - Outer box.
 * @csspart track - Background arc.
 * @csspart fill - Value arc.
 * @csspart range - Range band.
 * @csspart needle - Needle.
 * @csspart thumb - Rim knob.
 * @csspart tick - Tick line.
 * @csspart tick-label - Tick text.
 * @csspart value - Value readout.
 * @csspart unit - Unit.
 * @csspart label - Title.
 * @csspart badge - Delta and range badges.
 *
 * @fires {CustomEvent<WarGaugeValueDetail>} war-input - The value moves during interaction.
 * @fires {CustomEvent<WarGaugeValueDetail>} war-change - An interaction committed a value.
 * @fires {CustomEvent<number | null>} war-value-change - The user changed the value; the detail is the value.
 * @fires {CustomEvent<WarGaugeRangeDetail>} war-range-change - The value entered another range.
 * @fires {CustomEvent<WarGaugeThresholdDetail>} war-threshold-crossed - A threshold was crossed.
 * @fires {CustomEvent<WarGaugeValueDetail>} war-activate - A clickable gauge was activated.
 * @fires {CustomEvent<WarGaugeOverflowDetail>} war-out-of-range - The value is outside the scale.
 * @fires {CustomEvent<WarGaugeLocaleDetail>} war-locale-change - Locale or direction changed.
 */
export class WarGauge extends GaugeBaseScaleProperties {
  static override styles = [WarElement.styles, gaugeStyles];


  /** Loaded when one of their properties leaves its default. */
  static override features = defineFeatures({
    interact: {
      props: { interactive: false },
      load: () => import('./features/interact.js'),
    },
  });

  static readonly formAssociated = true;




  private readonly uid = `war-gauge-${++ids}`;


  override connectedCallback(): void {
    const host = getGaugeHost(this);
    super.connectedCallback();
    if (!host.internals && this.attachInternals) {
      try {
        host.internals = this.attachInternals();
      } catch {
        // Scoped subclasses created before upgrade have no internals.
      }
    }
    this.disposables.add(watchLocale(this, () => host.localeChanged()));
    this.disposables.add(WarUIConfig.subscribe(() => this.requestUpdate()));
    const document = this.ownerDocument;
    const visibility = () => {
      if (document.hidden && this.pauseWhenHidden) this.flush();
    };
    document.addEventListener('visibilitychange', visibility);
    this.disposables.add(() =>
      document.removeEventListener('visibilitychange', visibility),
    );
    const view = document.defaultView;
    if (view?.IntersectionObserver) {
      const watcher = new view.IntersectionObserver((entries) => {
        host.offscreen = !entries.at(-1)!.isIntersecting;
        if (host.offscreen && this.pauseOffscreen) this.flush();
      });
      watcher.observe(this);
      this.disposables.add(() => watcher.disconnect());
    }
    if (view?.ResizeObserver) {
      resizer ??= new view.ResizeObserver((entries) => {
        for (const entry of entries)
          resized
            .get(entry.target)
            ?.fit(Math.round(entry.contentRect.width * 2) / 2);
      });
      resized.set(this, getGaugeHost(this));
      resizer.observe(this);
      this.disposables.add(() => {
        resizer?.unobserve(this);
        resized.delete(this);
      });
    }
    this.disposables.add(() => this.release());
    host.joinGroup();
  }


  private release(): void {
    const host = getGaugeHost(this);
    host.stop();
    clearTimeout(host.peakTimer);
    clearTimeout(host.announceTimer);
    host.leaveGroup();
    host.ratioQuery?.removeEventListener('change', host.onRatioChange);
    host.canvasObserver?.disconnect();
    host.canvasObserver = undefined;
    host.observedCanvas = undefined;
  }


  /** Releases observers and timers; the element works again when re-added. */
  destroy(): void {
    this.remove();
  }


  /** Number of gauges watched by the shared resize observer. */
  static get observedCount(): number {
    return resized.size;
  }


  static clearFormatterCache(): void {
    formatters.clear();
  }


  static get formatterCacheSize(): number {
    return formatters.size;
  }
}

defineWarElement('gauge', WarGauge);

/** Registers a scoped copy of the element under another tag name. */
export function defineWarGauge(
  tagName: string,
  registry: CustomElementRegistry = customElements,
): string {
  if (!registry.get(tagName))
    registry.define(tagName, class extends WarGauge {});
  return tagName;
}

declare global {
  interface HTMLElementTagNameMap {
    'war-gauge': WarGauge;
  }
}
