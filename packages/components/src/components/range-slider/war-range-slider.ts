import { RANGE_SLIDER_CATALOG } from './range-slider-shared.js';
import { type PropertyValues, type TemplateResult } from 'lit';
import { createTheme, exportTokens, type BrandInput, type BrandTheme } from '@warlockcode/warui-themes';
import { defineWarElement } from '../../base/registration.js';
import { WarElement } from '../../base/war-element.js';
import { buildSliderThemeStyles } from '../slider/slider-theme.js';
import { rangeSliderStyles } from './range-slider-styles.js';
import { en as rangeSliderEnglish } from '@warlockcode/warui-core/i18n/messages/range-slider';
import { registerMessages } from '../../base/messages.js';
import { defineFeatures } from '../../base/features.js';
import { type WarRangeSliderSource, type WarRangeSliderChangeDetail, type WarRangeSliderNumberFormat, type WarRangeSliderDateFormat, type WarRangeSliderPalette, type WarRangeSliderThumbTemplate, type WarRangeSliderBounds, type WarRangeSliderPreset, type WarRangeSliderSegment, type WarRangeSliderMarker, type WarRangeSliderZone, type WarRangeSliderValidator, type WarRangeSliderTextFormat, type WarRangeSliderState } from './range-slider-types.js';
import { WarRangeSliderBaseRenderShell } from './range-slider-base-render-shell.js';
import { getRangeSliderHost } from './range-slider-host.js';

registerMessages('range-slider', 'en', rangeSliderEnglish);

const sizeTargets = new Map<Element, () => void>();

let sizeObserver: ResizeObserver | undefined;

/**
 * @tag war-range-slider
 *
 * Two (or more) thumbs on one scale. Built on the value model, formatting,
 * tick and theme helpers of `<war-slider>`.
 *
 * @fires war-input-start - A pointer or key interaction began.
 * @fires war-input - The value is changing.
 * @fires war-before-change - Cancelable, before a committed change.
 * @fires war-change - The committed value changed.
 * @fires war-input-end - The interaction ended.
 * @fires war-clamp - A move was limited by min, max, gap, span or a blocked zone.
 * @fires war-invalid - Validation failed.
 * @fires war-announce - A screen reader message was queued.
 * @fires war-submit - `submit()` was called.
 * @fires war-bounds - Bounds were loaded by `loadBounds`.
 * @fires war-error - A formatter or loader threw.
 * @csspart base
 * @csspart label
 * @csspart output
 * @csspart track
 * @csspart fill
 * @csspart thumb
 * @csspart tooltip
 * @csspart tick
 * @slot tooltip - Replaces the tooltip content of every thumb.
 * @slot empty - Content of the empty state.
 */
export class WarRangeSlider extends WarRangeSliderBaseRenderShell {
  static formAssociated = true;

  static override features = defineFeatures({
    histogram: {
      props: { histogram: null, data: null },
      load: () => import('./features/histogram.js'),
    },
    ticks: {
      props: { ticks: null, stops: null, tickFormat: null },
      load: () => import('./features/ticks.js'),
    },
    tools: {
      props: {
        inputs: false,
        keyboardAlternatives: false,
        presets: null,
        chip: false,
        count: null,
        brush: false,
        resetButton: false,
        clearButton: false,
        apply: false,
      },
      load: () => import('./features/tools.js'),
    },
  });

  static override styles = [
    WarElement.styles as never,
    buildSliderThemeStyles(),
    rangeSliderStyles,
  ];

  constructor() {
    super();
  }

  /** Replaces messages of a language for every range slider. */
  static setMessages(
    locale: string,
    messages: Record<string, string>,
  ): Record<string, string[]> {
    return RANGE_SLIDER_CATALOG.register(locale, messages);
  }

  /** Brand theme with contrast results; apply `tokens` or set `brand`. */
  static createTheme(brand: BrandInput): BrandTheme {
    const theme = createTheme(brand);
    theme.tokens['--war-range-slider-fill-color'] =
      theme.tokens['--war-color-primary'] ?? '';
    return theme;
  }

  /** Base theme tokens plus the range slider ones, as CSS text. */
  static exportTokens(
    theme: 'light' | 'dark' | 'high-contrast' = 'light',
  ): string {
    const own = [
      'width',
      'height',
      'gap',
      'thumb-size',
      'track-size',
      'radius',
      'fill-color',
      'track-color',
      'thumb-color',
      'thumb-border',
    ]
      .map((name) => `  /* --war-range-slider-${name} */`)
      .join('\n');
    return `${exportTokens(theme, ':root', { components: false })}\n:root {\n${own}\n}\n`;
  }

  /** Registers the element again under another tag, for micro-frontends. */
  static registerAs(prefix: string, registry?: CustomElementRegistry): string {
    return defineWarElement('range-slider', class extends WarRangeSlider {}, {
      prefix,
      registry,
    });
  }

  /** Attribute sets that cover the visual states, for screenshot tests. */
  static readonly referenceStates: readonly Record<string, string>[] = [
    { value: '20,80' },
    { value: '20,80', disabled: '' },
    { value: '20,80', readonly: '' },
    { value: '20,80', invalid: '' },
    { value: '20,80', orientation: 'vertical' },
    { value: '20,80', loading: '' },
  ];

  /** Number of instances sharing the one resize observer. */
  static getSharedObserverStats(): { observers: number; targets: number } {
    return { observers: sizeObserver ? 1 : 0, targets: sizeTargets.size };
  }

  // ---- lifecycle -----------------------------------------------------------

  override connectedCallback(): void {
    const host = getRangeSliderHost(this);
    super.connectedCallback();
    const view = this.ownerDocument.defaultView;
    if (view?.ResizeObserver) {
      sizeObserver ??= new view.ResizeObserver((entries) => {
        for (const entry of entries) sizeTargets.get(entry.target)?.();
      });
      sizeTargets.set(this, () => {
        const width = this.getBoundingClientRect().width;
        if (
          this.resizeMode === 'auto' &&
          width < this.minSize !== host.width < this.minSize
        )
          requestAnimationFrame(() => this.requestUpdate());
        host.width = width;
      });
      sizeObserver.observe(this);
      this.disposables.add(() => {
        sizeObserver?.unobserve(this);
        sizeTargets.delete(this);
        if (!sizeTargets.size) {
          sizeObserver?.disconnect();
          sizeObserver = undefined;
        }
      });
    }
    if (this.lazyParts && view?.IntersectionObserver) {
      host.visible = false;
      host.viewObserver = new view.IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          host.visible = true;
          host.viewObserver?.disconnect();
          this.requestUpdate();
        }
      });
      host.viewObserver.observe(this);
      this.disposables.add(() => host.viewObserver?.disconnect());
    }
    this.disposables.add(() => {
      for (const timer of host.timers.values()) clearTimeout(timer);
      host.timers.clear();
      host.dragging = null;
    });
  }

  /** Releases timers, observers and history; the element can be removed. */
  destroy(): void {
    const host = getRangeSliderHost(this);
    host.undoStack = [];
    host.redoStack = [];
    this.eventLog.length = 0;
    this.remove();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    const host = getRangeSliderHost(this);
    host.renderStart = performance.now();
    if (!this.hasUpdated) {
      if (this.defaultValue && !this.value) this.value = this.defaultValue;
      if (this.syncUrl || this.persistKey) host.restore();
    }
    const keys = [
      'value',
      'min',
      'max',
      'step',
      'mode',
      'minGap',
      'maxSpan',
      'type',
      'stops',
    ] as const;
    if (!host.selfUpdate && keys.some((k) => changed.has(k as never))) {
      host.points = host.pointsOf(this.value);
      host.committed = [...host.points];
    }
    host.selfUpdate = false;
    host.initial ??= [...host.points];
    if (changed.has('locale' as never) && this.locale)
      void RANGE_SLIDER_CATALOG.load(this.locale).then(
        () => {
          this.requestUpdate();
          host.send('locale-change', { locale: this.locale });
        },
        () => undefined,
      );
    if (changed.has('loadBounds' as never)) void host.load();
  }

  protected override updated(): void {
    const host = getRangeSliderHost(this);
    host.renders += 1;
    host.lastRenderMs = performance.now() - host.renderStart;
    if (this.renderBudget > 0 && host.lastRenderMs > this.renderBudget)
      host.send('budget', {
        ms: host.lastRenderMs,
        budget: this.renderBudget,
      });
    this.toggleAttribute('data-vertical', this.orientation === 'vertical');
    host.syncForm();
    const states = host.internals?.states;
    if (states)
      for (const [name, on] of [
        ['dirty', this.dirty],
        ['touched', this.touched],
        ['invalid', host.showInvalid],
        ['dragging', !!host.dragging],
        ['busy', this.busy],
      ] as const) {
        if (on) states.add(name);
        else states.delete(name);
      }
  }

  override render(): TemplateResult {
    const host = getRangeSliderHost(this);
    const label = this.label || host.text('rangeSliderLabel');
    const brand = this.brand
      ? WarRangeSlider.createTheme({ color: this.brand }).tokens
      : {};
    return host.renderBase(label, brand);
  }
}

defineWarElement('range-slider', WarRangeSlider);

export { type WarRangeSliderSource, type WarRangeSliderChangeDetail, type WarRangeSliderNumberFormat, type WarRangeSliderDateFormat, type WarRangeSliderPalette, type WarRangeSliderThumbTemplate, type WarRangeSliderBounds, type WarRangeSliderPreset, type WarRangeSliderSegment, type WarRangeSliderMarker, type WarRangeSliderZone, type WarRangeSliderValidator, type WarRangeSliderTextFormat, type WarRangeSliderState } from './range-slider-types.js';
