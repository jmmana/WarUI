/**
 * `<war-ui-config>`: a provider element whose attributes become the defaults of
 * every `<war-rating>` inside it. Precedence for a rating: its own property,
 * the nearest provider, a farther provider, the global `WarUIConfig`, then the
 * built-in default.
 */
import {
  emitUiConfigChange,
  getUiConfigMessages,
} from '../../base/ui-config-providers.js';

export {
  getRatingProviderValues,
  getRatingProviderValues as ratingProviderValues,
  syncUiConfig as subscribeRatingConfig,
  type WarRatingProviderValues,
} from '../../base/ui-config-providers.js';

const Base = globalThis.HTMLElement ?? (class {} as typeof HTMLElement);

export class WarUIConfigElement extends Base {
  static readonly observedAttributes = [
    'theme',
    'density',
    'locale',
    'respect-reduced-motion',
    'i18n',
    'position',
    'elevate-on-scroll',
    'glass-on-scroll',
  ];

  private dictionary: Readonly<Record<string, string>> | undefined;

  /**
   * Takes over an `i18n` assigned before the element was defined: left as an
   * own property it would hide the accessor from every later assignment.
   * @exception sync-public-contract: runs at the upgrade, before any other assignment.
   */
  constructor() {
    super();
    if (!Object.prototype.hasOwnProperty.call(this, 'i18n')) return;
    const early = this as { i18n?: Readonly<Record<string, string>> };
    const value = early.i18n;
    delete early.i18n;
    this.i18n = value;
  }

  /**
   * Message overrides; the `i18n` attribute accepts the same shape as JSON.
   * @exception sync-public-contract: public property WarUIConfigElement.i18n is read synchronously by ratings.
   */
  get i18n(): Readonly<Record<string, string>> {
    return (
      this.dictionary ??
      getUiConfigMessages({
        getAttribute: (name: string) => this.getAttribute(name),
      } as Element)
    );
  }

  /**
   * Sets the message overrides of the config element.
   * @exception sync-public-contract: public property WarUIConfigElement.i18n is set by apps before ratings render.
   */
  set i18n(value: Readonly<Record<string, string>> | null | undefined) {
    this.dictionary = value ?? undefined;
    emitUiConfigChange();
  }

  /**
   * Tells the subscribers that an attribute changed.
   * @exception sync-public-contract: browser custom element callback attributeChangedCallback runs on the attribute change.
   */
  attributeChangedCallback(): void {
    emitUiConfigChange();
  }

  /**
   * Tells the subscribers that the element connected.
   * @exception sync-public-contract: browser custom element callback connectedCallback runs on connect.
   */
  connectedCallback(): void {
    emitUiConfigChange();
  }

  /**
   * Tells the subscribers that the element disconnected.
   * @exception sync-public-contract: browser custom element callback disconnectedCallback runs on disconnect.
   */
  disconnectedCallback(): void {
    emitUiConfigChange();
  }
}

if (
  globalThis.customElements &&
  !globalThis.customElements.get('war-ui-config')
)
  globalThis.customElements.define('war-ui-config', WarUIConfigElement);
