import { DateTimePickerAliasPropertiesBase } from './date-time-picker-base-alias-properties.js';
import { loadFeature } from '../../base/features.js';
import { WarDateTimePickerError } from './events/errors.js';
import type { PickerEvents } from './events/context.js';
import type { WarDateTimePickerEvent, WarDateTimePickerEventMap } from './events/types.js';
export type { WarDateTimePickerEventMap };
import type { WarDateTimeCloseOptions, WarDateTimeOpenOptions } from './events/methods-popup.js';
import type { WarDateTimeClearOptions, WarDateTimeFocusOptions, WarDateTimeFocusPartName, WarDateTimeNavigateOptions } from './events/methods.js';
import type { WarDateTimeResolveOptions, WarDateTimeValidationReport } from './events/validate.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

type Events = typeof import('./features/events.js');

/** Where `inputRef` puts the native input. */
export type WarDateTimeInputRef = { current: HTMLInputElement | null } | ((input: HTMLInputElement | null) => void);

/**
 * Options and promise methods of the event catalogue.
 * @fires {CustomEvent<WarDateTimePickerEventMap['change']>} war-picker-change - Catalogue `change`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['input']>} war-picker-input - Catalogue `input`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['accept']>} war-picker-accept - Catalogue `accept`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['open']>} war-picker-open - Catalogue `open`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['close']>} war-picker-close - Catalogue `close`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['focus']>} war-picker-focus - Catalogue `focus`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['blur']>} war-picker-blur - Catalogue `blur`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['viewChange']>} war-picker-view-change - Catalogue `viewChange`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['monthNavigate']>} war-picker-month-navigate - Catalogue `monthNavigate`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['error']>} war-picker-error - Catalogue `error`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['rangeProgress']>} war-picker-range-progress - Catalogue `rangeProgress`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['beforeOpen']>} war-picker-before-open - Catalogue `beforeOpen`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['beforeClose']>} war-picker-before-close - Catalogue `beforeClose`.
 * @fires {CustomEvent<WarDateTimePickerEventMap['beforeChange']>} war-picker-before-change - Catalogue `beforeChange`.
 */
export class DateTimePickerCatalogueBase extends DateTimePickerAliasPropertiesBase {
  static override properties = {
    ...DateTimePickerAliasPropertiesBase.properties,
    eventCatalogue: { type: Boolean, attribute: 'event-catalogue' },
    emitOnPropChange: { type: Boolean, attribute: 'emit-on-prop-change' },
    rangeHoverEvents: { type: Boolean, attribute: 'range-hover-events' },
    onPickerEvent: { attribute: false },
    inputRef: { attribute: false },
  };

  /** Loads the `war-picker-*` events. A listener for one of them does the same. */
  declare eventCatalogue: boolean | undefined;

  /** Also raises `change` when the app sets the value. */
  declare emitOnPropChange: boolean | undefined;

  /** Adds `preview` steps to `rangeProgress`. */
  declare rangeHoverEvents: boolean | undefined;

  /** Receives every catalogue event. */
  declare onPickerEvent: ((event: WarDateTimePickerEvent) => void) | undefined;

  declare inputRef: WarDateTimeInputRef | undefined;

  /** Set by the loaded feature, so a call made inside a handler is queued at once.
   * @internal */
  catalogue: { events: Events; ctx: PickerEvents } | undefined;

  private openingPopup: Promise<void> | undefined;

  /** Runs a method of the catalogue, loading it first when needed. */
  private handleCatalogue<T>(run: (events: Events, ctx: PickerEvents) => Promise<T>): Promise<T> {
    const call = (): Promise<T> => {
      const loaded = this.catalogue;
      return loaded ? run(loaded.events, loaded.ctx) : Promise.reject(new WarDateTimePickerError('not-mounted'));
    };
    if (this.catalogue) return call();
    return loadFeature(this as unknown as WarDateTimePicker, 'events').then(call);
  }

  /** Opens the popup; resolves once it is open and announced. */
  openPopup(options?: WarDateTimeOpenOptions): Promise<void> {
    this.openingPopup ??= this.handleCatalogue((events, ctx) => events.openPopup(ctx, options)).finally(
      () => (this.openingPopup = undefined),
    );
    return this.openingPopup;
  }

  /** Closes the popup, keeping or dropping what is pending. */
  closePopup(options?: WarDateTimeCloseOptions): Promise<void> {
    return this.handleCatalogue((events, ctx) => events.closePopup(ctx, options));
  }

  /** Clears as a person would, and resolves with the previous value. */
  applyClear(options?: WarDateTimeClearOptions): Promise<unknown> {
    return this.handleCatalogue((events, ctx) => events.applyClear(ctx, options));
  }

  /** Shows the month of a date; resolves with the visible range. */
  openDate(date: Date | number | string, options?: WarDateTimeNavigateOptions): Promise<{ start: string; end: string }> {
    return this.handleCatalogue((events, ctx) => events.openDate(ctx, date, options));
  }

  /** Focuses the input, a segment, the trigger or the grid. */
  focusTarget(target?: WarDateTimeFocusPartName, options?: WarDateTimeFocusOptions): Promise<void> {
    return this.handleCatalogue((events, ctx) => events.focusTarget(ctx, target, options));
  }

  /** Validates and lists every violation, async validator included. */
  resolveValidation(options?: WarDateTimeResolveOptions): Promise<WarDateTimeValidationReport> {
    return this.handleCatalogue((events, ctx) => events.resolveValidation(ctx, options));
  }
}
