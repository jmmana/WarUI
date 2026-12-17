import { defaultTrueConverter, bufferedConverter, compareImagesConverter, confirmConverter, ratingConverter, speedConverter, zoomConverter } from './slider-model.js';
import { type WarSliderColorPalette } from './slider-theme.js';
import { type PropertyDeclarations } from 'lit';
import { SliderDisplayPropertiesBase } from './slider-base-display-properties.js';

/** Declares the media, zoom, stream, pending, schedule, rating, speed, server rendering, theme and model properties of the slider. */
export class SliderMediaThemePropertiesBase extends SliderDisplayPropertiesBase {
  static override properties: PropertyDeclarations = {
    media: { attribute: 'media' },
    volumeCurve: { attribute: 'volume-curve', reflect: true },
    muted: { type: Boolean, reflect: true },
    muteButton: { type: Boolean, attribute: 'mute-button', reflect: true },
    seek: { type: Boolean, reflect: true },
    buffered: { converter: bufferedConverter },
    chapters: { attribute: false },
    liveStream: { type: Boolean, attribute: 'live-stream', reflect: true },
    resetButton: { type: Boolean, attribute: 'reset-button', reflect: true },
    zoom: { converter: zoomConverter },
    throttle: { type: Number, reflect: true },
    lockWhileDragging: {
      attribute: 'lock-while-dragging',
      converter: defaultTrueConverter,
      reflect: true,
    },
    pending: { type: Boolean, reflect: true },
    confirm: { converter: confirmConverter },
    schedule: { attribute: false },
    compareImages: {
      attribute: 'compare-images',
      converter: compareImagesConverter,
    },
    rating: { converter: ratingConverter },
    neutralStart: { type: Boolean, attribute: 'neutral-start', reflect: true },
    speed: { converter: speedConverter },
    ssr: { type: Boolean, reflect: true },
    debug: { type: Boolean, reflect: true },
    theme: { reflect: true },
    selected: { type: Boolean, reflect: true },
    tokens: { attribute: false },
    brand: { attribute: false },
    palette: {
      converter: {
        fromAttribute: (raw: string | null) => {
          if (raw === null) return null;
          const trimmed = raw.trim();
          if (!trimmed) return null;
          if (trimmed.startsWith('{')) {
            try {
              return JSON.parse(trimmed) as WarSliderColorPalette;
            } catch {
              return trimmed;
            }
          }
          return trimmed;
        },
        toAttribute: (val: unknown) =>
          typeof val === 'string' ? val : null,
      },
    },
    fontScale: { type: Number, attribute: 'font-scale' },
    emptyText: { attribute: 'empty-text' },
    emptyMessage: { attribute: 'empty-message' },
    nonce: { reflect: true },
    adapter: { attribute: false },
    model: { attribute: false },
    container: { attribute: false },
    tagPrefix: { attribute: 'tag-prefix' },
  };

  declare media: HTMLMediaElement | string | null;

  declare volumeCurve: 'linear' | 'perceptual' | 'logarithmic';

  declare muted: boolean;

  declare muteButton: boolean;

  declare seek: boolean;

  declare buffered: number | readonly { start: number; end: number }[] | null;

  declare chapters:
    | readonly { time: number; label: string; thumbnail?: string }[]
    | null;

  declare liveStream: boolean;

  declare resetButton: boolean;

  declare zoom:
    | boolean
    | {
        fitValue?: number;
        defaultValue?: number;
        snapLevels?: readonly number[];
        snapRadius?: number;
        showFit?: boolean;
        showReset?: boolean;
      }
    | null;

  declare throttle: number;

  declare lockWhileDragging: boolean;

  declare pending: boolean;

  declare confirm:
    | boolean
    | ((
        value: number | string | Date,
        rawValue: number,
        element: HTMLElement,
      ) => boolean | Promise<boolean>)
    | null;

  declare schedule:
    | {
        value?: number | string | Date;
        durationMs?: number;
        returnTo?: number | string | Date;
        startAt?: string | number | Date;
        endAt?: string | number | Date;
        timeZone?: string;
        label?: string;
        autoStart?: boolean;
      }
    | readonly {
        value: number | string | Date;
        durationMs?: number;
        returnTo?: number | string | Date;
        startAt?: string | number | Date;
        endAt?: string | number | Date;
        timeZone?: string;
        label?: string;
      }[]
    | null;

  declare compareImages:
    | boolean
    | {
        beforeSrc?: string;
        afterSrc?: string;
        beforeAlt?: string;
        afterAlt?: string;
        beforeLabel?: string;
        afterLabel?: string;
        aspectRatio?: string;
      }
    | null;

  declare rating:
    | boolean
    | readonly { value: number; label: string; emoji?: string }[]
    | null;

  declare neutralStart: boolean;

  declare speed:
    | boolean
    | {
        presets?: readonly { label: string; value: number }[];
        defaultSpeed?: number;
        allowPause?: boolean;
        respectReducedMotion?: boolean;
      }
    | null;

  declare ssr: boolean;

  declare debug: boolean;

  declare theme: 'light' | 'dark' | 'auto' | 'high-contrast';

  declare selected: boolean;

  declare tokens: Record<string, string> | null;

  declare brand:
    | string
    | {
        color: string;
        radius?: string;
        font?: string;
        scheme?: 'light' | 'dark';
      }
    | null;

  declare palette:
    | string
    | {
        kind: 'sequential' | 'diverging' | 'categorical';
        colorBlindSafe: boolean;
        colors: readonly string[];
      }
    | null;

  declare fontScale: number | null;

  declare emptyText: string;

  declare emptyMessage: string;

  declare nonce: string;

  declare adapter: {
    name?: string;
    fromModel(model: unknown): number | string | Date | null | undefined;
    toModel(value: number | string | Date, previousModel?: unknown): unknown;
    extractStops?(
      model: unknown,
    ): readonly (string | number | Record<string, unknown>)[] | null;
    extractBounds?(
      model: unknown,
    ): { min?: number; max?: number; step?: number } | null;
  } | null;

  declare model: unknown;

  declare container: HTMLElement | string | null;

  declare tagPrefix: string;

  constructor() {
    super();
    this.media = null;
    this.volumeCurve = 'perceptual';
    this.muted = false;
    this.muteButton = false;
    this.seek = false;
    this.buffered = null;
    this.chapters = null;
    this.liveStream = false;
    this.resetButton = false;
    this.zoom = false;
    this.throttle = 0;
    this.lockWhileDragging = true;
    this.pending = false;
    this.confirm = false;
    this.schedule = null;
    this.compareImages = false;
    this.rating = false;
    this.neutralStart = false;
    this.speed = false;
    this.ssr = false;
    this.debug = false;
    this.theme = 'auto';
    this.selected = false;
    this.tokens = null;
    this.brand = null;
    this.palette = null;
    this.fontScale = null;
    this.emptyText = '';
    this.emptyMessage = '';
    this.nonce = '';
    this.adapter = null;
    this.model = undefined;
    this.container = null;
    this.tagPrefix = '';
  }
}
