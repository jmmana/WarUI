import type { Messages, MessageValues } from '@warlockcode/warui-core/i18n/catalog';
import type { ControllerHost } from './focus-utils.js';
import { LocaleController } from './locale-controller.js';
import { formatSharedMessage } from './shared-messages.js';

/**
 * Keeps a Lit host in sync with its language, writing direction and catalog.
 * Without a catalog it reads the texts each component registered for itself
 * (see `base/messages`) and carries no `Messages` code.
 */
export class LocalizeController extends LocaleController {
  constructor(
    host: ControllerHost,
    private readonly messages?: Messages,
  ) {
    super(host, messages && ((locale) => messages.load(locale)));
  }

  message(key: string, values?: MessageValues): string {
    return this.messages
      ? this.messages.format(key, this.locale, values)
      : formatSharedMessage(key, this.locale, values);
  }
}
