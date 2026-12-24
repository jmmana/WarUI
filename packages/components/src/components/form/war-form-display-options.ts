/** The settings of war-form that say how messages are shown and read (FORM-A05). */
import type {
  WarFormAnnouncementOptions,
  WarFormErrorContainer,
  WarFormErrorDisplayMode,
  WarFormErrorPlacement,
} from './form-display-types.js';
import type { Untyped } from './form-path-types.js';
import { WarFormApi } from './war-form-api.js';

export abstract class WarFormDisplayOptions<
  TValues = Untyped,
> extends WarFormApi<TValues> {
  /** When messages show; unset shows each as it is found. */
  declare errorDisplayMode?: WarFormErrorDisplayMode;
  /** What rechecks a field after a submit, with `errorDisplayMode`. */
  declare revalidateMode?: 'change' | 'blur';
  /** Where a message goes: `below` (default), `above` or `inline-end`. */
  declare errorPlacement?: WarFormErrorPlacement;
  /** An own element for the messages of a field. */
  declare errorContainer?: WarFormErrorContainer;
  /** Keeps the line of a message there, so nothing moves. */
  declare reserveErrorSpace?: boolean;
  /** True lists every failing rule of a field; false shows the first. */
  declare showAllErrors?: boolean;
  /** The most messages of a list; 0 or unset for all. */
  declare maxErrorsPerField?: number;
  /** Rule keys in the order their messages matter. */
  declare validatorPriority?: readonly string[];
  /** Asked for a text nobody has; its answer is shown. */
  declare onMissingMessage?: (
    key: string,
    locale: string,
    path: string,
  ) => string | undefined;
  /** How changes of the errors are read to a screen reader. */
  declare liveAnnouncements?: WarFormAnnouncementOptions;
  /** Room left above a field scrolled to, in pixels. */
  declare scrollOffset?: number;
  /** Reads a text of the page, in the same queue as the messages. */
  declare readonly announce: (
    message: string,
    politeness?: 'polite' | 'assertive',
  ) => Promise<void>;
  /** Puts a message of the page on a field; it stays as a server one does. */
  declare readonly setFieldError: (
    path: string,
    error: string | { message: string; key?: string; severity?: 'error' },
  ) => Promise<void>;
  /** Takes every message off a field. */
  declare readonly clearFieldError: (path: string) => Promise<void>;
  /** Whether there is a message, on a path or anywhere. */
  declare readonly hasErrors: (path?: string) => boolean;
}
