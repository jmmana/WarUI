import { Messages, type MessageValues } from '@warlockcode/warui-core/i18n/catalog';
import type { ControllerHost } from './focus-utils.js';
import { LocaleController } from './locale-controller.js';

// Reads the texts each component registered for itself (see `base/messages`);
// it imports no catalog of every component.
export const sharedMessages = new Messages();

/** Keeps a Lit host in sync with its language, writing direction and catalog. */
export class LocalizeController extends LocaleController {
  constructor(
    host: ControllerHost,
    private readonly messages = sharedMessages,
  ) {
    super(host, (locale) => messages.load(locale));
  }

  message(key: string, values?: MessageValues): string {
    return this.messages.format(key, this.locale, values);
  }
}
