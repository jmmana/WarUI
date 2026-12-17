import { SliderInteractionPropertiesBase } from './slider-base-interaction-properties.js';

/** Declares the popover, validation, media and runtime properties of the slider. */
export class SliderRuntimePropertiesBase extends SliderInteractionPropertiesBase {
  declare print: boolean;

  declare floating: boolean;

  declare popoverOpen: boolean;

  declare popoverLabel: string;

  declare popoverPlacement: 'bottom' | 'top' | 'start' | 'end';

  declare submitAs: 'string' | 'number' | 'percentage' | 'json';

  declare required: boolean;

  declare invalid: boolean;

  declare error: string;

  declare validateOn: 'blur' | 'change' | 'input' | 'submit' | 'always';

  declare validators:
    | readonly ((
        value: number | string | Date,
        rawValue: number,
        element: HTMLElement,
      ) => unknown)[]
    | null;

  declare presets:
    | readonly {
        label: string;
        value: number | string | Date;
        description?: string;
        disabled?: boolean;
      }[]
    | null;

  declare debounce: number;

  declare commitOn: 'change' | 'release' | 'immediate';

  declare warn:
    | boolean
    | number
    | { min?: number; max?: number }
    | ((
        value: number | string | Date,
        rawValue: number,
      ) => boolean | string | null | undefined)
    | null;

  declare warnMessage: string;

  declare warnSuggestion: string;

  declare warnConfirmable: boolean;

  declare link: string;

  declare total: number | null;

  declare linkLocked: boolean;

  declare busy: boolean;

  declare onSubmit:
    | ((
        value: number | string | Date,
        rawValue: number,
        element: HTMLElement,
      ) => unknown)
    | null;

  declare persistKey: string;

  declare persistStorage: 'local' | 'session' | 'none';

  declare persistTtl: number | null;

  declare persistVersion: number;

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

  declare perf: boolean;

  declare renderBudget: number;

  declare maxPoints: number;

  declare sampling: 'auto' | 'uniform' | 'aggregate' | 'min-max' | 'none';

  declare windowing: boolean;

  declare animateChanges: boolean;

  declare paused: boolean;

  declare lazyParts: boolean;

  declare sharedObservers: boolean;

  declare lazy: boolean;

  declare lazyLoader:
    | ((feature: 'zoom' | 'export' | 'editor' | 'diagnostics') => Promise<unknown>)
    | null;

  declare errorState: boolean;

  declare resizeMode: 'auto' | 'compact' | 'minimal' | 'full';

  declare minSize: number;

  declare testHooks: boolean;

  declare clock: {
    now(): number;
    setTimeout?(callback: () => void, ms: number): unknown;
    clearTimeout?(id: unknown): void;
    setInterval?(callback: () => void, ms: number): unknown;
    clearInterval?(id: unknown): void;
  } | null;

  declare fixedLocale: string;

  declare referenceStates: readonly {
    readonly id: string;
    readonly label: string;
    readonly attrs: Readonly<Record<string, string | boolean | number>>;
    readonly theme?: 'light' | 'dark' | 'high-contrast';
  }[];

  declare diagnosticsPanel: boolean;
}
