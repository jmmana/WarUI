import type { PropertyDeclarations } from 'lit';
import type {
  WarCopyContext,
  WarCopyBeforeHook,
  WarCopyInteractionDetail,
  WarClipboard,
  WarCopyErrorMessages,
} from './copy-button-types.js';
import type { ColorPalette } from './copy-theming.js';
import type { WarCopyClock } from './copy-reliability.js';
import { CopyLocalePropertiesBase } from './copy-button-base-locale-properties.js';

/** Declares the data, hook, storage, clipboard and clock properties of the copy button. */
export class CopyHookPropertiesBase extends CopyLocalePropertiesBase {
  static override properties: PropertyDeclarations = {
    customPalette: { attribute: false },
    beforeCopy: { attribute: false },
  };

  /** List of values joined with `separator` (property only). */
  values: readonly unknown[] | undefined;

  /** Rows for `format="tsv" | "csv"` (property only). */
  rows: readonly unknown[][] | undefined;

  /** Extra query parameters merged into `url` (property only). */
  params: Readonly<Record<string, string>> | undefined;

  /** Async or sync content supplier, called at click time (property only). */
  getValue: ((context: WarCopyContext) => string | Promise<string>) | undefined;

  /** Changes the plain text just before it is copied; may be async (property only). */
  transform: ((text: string) => string | Promise<string>) | undefined;

  /** Cancelable sync or async hook called before writing to the clipboard (property only). */
  declare beforeCopy: WarCopyBeforeHook | undefined;

  /** Optional analytics-free interaction observer callback (property only). */
  interaction: ((detail: WarCopyInteractionDetail) => void) | undefined;

  /** Optional storage override for `persistKey` (defaults to `window.localStorage`; set `null` to disable). */
  storage: Storage | null | undefined;

  /** Per-instance clipboard; defaults to `navigator.clipboard`. Inject a mock in tests. */
  clipboard: WarClipboard | undefined;

  /** Messages by failure reason, overriding the translated defaults (property only). */
  errorMessages: WarCopyErrorMessages | undefined;

  /** Custom palette object applied to preview and status tokens (property only). */
  declare customPalette: ColorPalette | undefined;

  /** Optional deterministic clock for timers, perf timings and event logs. */
  clock: WarCopyClock | undefined;

  /** Optional lazy feature loader override for tests or custom bundles. */
  lazyFeatureLoader: ((feature: string) => Promise<unknown>) | undefined;
}
