import { type ReactiveController } from 'lit';
import { resolveDirection, resolveLocale } from '@warlockcode/warui-core/i18n/locale';
import type { ControllerHost } from './focus-utils.js';

/**
 * Keeps a Lit host in sync with its language and writing direction. Unlike
 * `LocalizeController` it holds no `Messages` instance; elements read their
 * texts from `base/messages`.
 */
export class LocaleController implements ReactiveController {
  private observer?: MutationObserver;
  private request = 0;
  private requestedLocale?: string;
  private currentLocale = 'en';
  private currentDirection: 'ltr' | 'rtl' = 'ltr';

  /** Registers on the host. @exception default-path every host builds it in its own constructor. */
  constructor(
    private readonly host: ControllerHost,
    private readonly loadTexts: (locale: string) => Promise<unknown> = () =>
      Promise.resolve(),
  ) {
    host.addController(this);
  }

  get locale(): string {
    return this.currentLocale;
  }

  get direction(): 'ltr' | 'rtl' {
    return this.currentDirection;
  }

  /** Starts watching `lang` and `dir`. @exception default-path Lit calls it when the host connects. */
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

  /** Stops watching. @exception sync-public-contract Lit calls it synchronously from the host's `disconnectedCallback` (`element.remove()`). */
  hostDisconnected(): void {
    this.observer?.disconnect();
    this.observer = undefined;
    this.requestedLocale = undefined;
    this.request++;
  }

  /** Re-resolves language and direction. @exception default-path `hostConnected` calls it before the first render. */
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
    if (locale !== this.currentLocale || direction !== this.currentDirection) {
      this.currentLocale = locale;
      this.currentDirection = direction;
      this.host.requestUpdate();
    }
    if (locale !== this.requestedLocale) {
      this.requestedLocale = locale;
      // Draw once more after the current task, so texts registered after the
      // element connected (a locale module imported later) show up.
      const request = ++this.request;
      void this.loadTexts(locale).then(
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
