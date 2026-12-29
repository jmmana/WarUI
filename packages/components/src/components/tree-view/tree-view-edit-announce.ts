/** Error messages and what screen readers hear while editing. */
import { LiveRegionController } from '../../controllers/live-region.js';
import type { TreeViewHost } from './tree-view-host.js';
import type {
  WarTreeAnnouncementEvent,
  WarTreeAnnouncementValues,
  WarTreeEditError,
  WarTreeEditErrorCode,
} from './tree-view-edit-types.js';

const ERROR_KEYS: Record<WarTreeEditErrorCode, string> = {
  required: 'editRequired',
  minLength: 'editMinLength',
  maxLength: 'editMaxLength',
  forbiddenChars: 'editForbidden',
  bidi: 'editBidi',
  pattern: 'editPattern',
  duplicate: 'editDuplicate',
  custom: 'editInvalid',
  parse: 'editInvalid',
  async: 'editInvalid',
  unavailable: 'editUnavailable',
  timeout: 'editTimeout',
  save: 'editSaveFailed',
};

const EVENT_KEYS: Record<WarTreeAnnouncementEvent, string> = {
  editStart: 'editStarted',
  commit: 'editCommitted',
  cancel: 'editCancelled',
  error: '',
  rollback: 'editFailed',
};

const REPEAT_MS = 1000;

export class EditAnnouncer {
  readonly #assertive: LiveRegionController;
  #last = '';
  #lastAt = 0;

  constructor(private readonly host: TreeViewHost) {
    this.#assertive = new LiveRegionController(host, {
      politeness: 'assertive',
    });
  }

  /** The error for `code`, with the text given or the one of `messages`. */
  getError(
    code: WarTreeEditErrorCode,
    detail: Record<string, string | number> = {},
    text?: string,
  ): WarTreeEditError {
    const own = this.host.messages?.[code];
    const message =
      text ??
      (typeof own === 'function' ? own(detail) : own) ??
      this.host.message(`treeView.${ERROR_KEYS[code]}`, detail);
    return { code, message };
  }

  /** Says `text` once: the same one within a second is dropped. */
  say(text: string, politeness: 'polite' | 'assertive' = 'polite'): void {
    if (!text || this.host.announcements === 'off') return;
    const now = Date.now();
    if (text === this.#last && now - this.#lastAt < REPEAT_MS) return;
    this.#last = text;
    this.#lastAt = now;
    if (politeness === 'assertive') this.#assertive.announce(text);
    else this.host.announce(text);
  }

  event(
    event: WarTreeAnnouncementEvent,
    values: Partial<WarTreeAnnouncementValues>,
  ): void {
    const { host } = this;
    const { announcements } = host;
    if (announcements === 'off') return;
    const limit = host.announcementMaxLength;
    const short = (text = '') =>
      text.length > limit ? `${text.slice(0, limit)}…` : text;
    const all = {
      oldValue: short(values.oldValue),
      newValue: short(values.newValue),
      error: values.error ?? '',
      node: values.node ?? {},
    };
    const own =
      announcements === 'default' ? undefined : announcements?.[event];
    const label = event === 'commit' ? all.newValue : all.oldValue;
    const text =
      typeof own === 'function'
        ? own(all)
        : (own?.replace(
            /\{(oldValue|newValue|error)\}/g,
            (_, name: 'oldValue' | 'newValue' | 'error') => all[name],
          ) ??
          (event === 'error'
            ? all.error
            : host.message(`treeView.${EVENT_KEYS[event]}`, {
                label,
                reason: all.error,
              })));
    this.say(text, event === 'rollback' ? 'assertive' : 'polite');
  }
}
