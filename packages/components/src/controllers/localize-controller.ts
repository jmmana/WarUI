import { type ReactiveController } from 'lit';
import { Messages, type MessageValues } from '@warlockcode/warui-core';
import { resolveDirection, resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import { type ControllerHost } from './focus-utils.js';

// Reads the texts each component registered for itself (see `base/messages`);
// it imports no catalog of every component.
const sharedMessages = new Messages();

/** Keeps a Lit host in sync with its language, writing direction and catalog. */
export class LocalizeController implements ReactiveController {
  private observer?: MutationObserver;
  private request = 0;
  private requestedLocale?: string;
  private currentLocale = 'en';
  private currentDirection: 'ltr' | 'rtl' = 'ltr';

  constructor(
    private readonly host: ControllerHost,
    private readonly messages = sharedMessages,
  ) {
    host.addController(this);
  }

  get locale(): string {
    return this.currentLocale;
  }

  get direction(): 'ltr' | 'rtl' {
    return this.currentDirection;
  }

  message(key: string, values?: MessageValues): string {
    return this.messages.format(key, this.locale, values);
  }

  hostConnected(): void {
    const view = this.host.ownerDocument.defaultView;
    if (view) {
      this.observer = new view.MutationObserver(() => {
        this.refresh();
        // The host may read the raw `lang`/`dir` attributes, so always re-render.
        this.host.requestUpdate();
      });
      const options = { attributes: true, attributeFilter: ['lang', 'dir'] };
      this.observer.observe(this.host, options);
      this.observer.observe(this.host.ownerDocument.documentElement, options);
    }
    this.refresh();
  }

  hostDisconnected(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    this.requestedLocale = undefined;
    this.request++;
  }

  readonly refresh = (): void => {
    const document = this.host.ownerDocument;
    const root = document.documentElement;
    const locale = resolveLocale(
      this.host.getAttribute('lang'),
      root.lang,
      document.defaultView?.navigator.languages,
    );
    const direction = resolveDirection(
      locale,
      this.host.getAttribute('dir'),
      root.dir,
    );
    const languageChanged = locale !== this.currentLocale;
    if (languageChanged || direction !== this.currentDirection) {
      this.currentLocale = locale;
      this.currentDirection = direction;
      this.host.requestUpdate();
    }
    if (locale !== this.requestedLocale) {
      this.requestedLocale = locale;
      const request = ++this.request;
      void this.messages.load(locale).then(
        () => {
          if (request === this.request && this.host.isConnected)
            this.host.requestUpdate();
        },
        () => {
          // The English texts remain available if a locale pack cannot load.
        },
      );
    }
  };
}

/** Adds or replaces built-in text for every component; returns rejected keys. */
export function registerSharedMessages(
  locale: string,
  catalog: Readonly<Record<string, unknown>>,
): Record<string, string[]> {
  return sharedMessages.register(locale, catalog);
}
