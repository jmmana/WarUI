import type { PropertyValues } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { clearFind } from './find.js';
import { QueryHistory } from './history.js';
import { ScanDetector } from './extras.js';
import type { Suggestion } from './suggest.js';
import type { WarSearchBoxRecognizer, Entry } from './search-box-types.js';
import { getSearchBoxHost } from './search-box-host.js';
import { handlePop } from './search-box-query.js';
import { handleKey, handleShortcut, formResetCallback, firstUpdated, updated, willUpdate } from './search-box-input.js';
import { stopVoice, releaseImage } from './search-box-media.js';
import { renderExtras, showTip, hideTip, renderTools } from './search-box-render-tools.js';
import { renderMeta, renderRecovery } from './search-box-meta.js';
import { renderPopup } from './search-box-popup.js';
import { renderField, render } from './search-box-render.js';

/** Campos privados, ciclo de vida de Lit, handlers y renderizado de `WarSearchBox`. */
export class SearchBoxBaseLifecycle extends WarElement {
  private readonly scanner = new ScanDetector();

  private recognition: WarSearchBoxRecognizer | undefined;

  private lastSearched: string | undefined;

  private frozen: Entry[] | undefined;

  private readonly events: { type: string; detail: unknown; at: number }[] = [];

  private shownLocale = '';

  readonly internals: ElementInternals | undefined =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  private readonly localize = new LocalizeController(this);

  private readonly history = new QueryHistory();

  private timer: unknown;

  private controller: AbortController | undefined;

  private readonly answers = new Map<string, readonly Suggestion[]>();

  private ranges: Range[] = [];

  private lastQuery = '';

  override connectedCallback(): void {
    super.connectedCallback();
    const doc = this.ownerDocument;
    doc.addEventListener('keydown', this.handleShortcut);
    const view = doc.defaultView;
    view?.addEventListener('popstate', this.handlePop);
    this.disposables.add(() => {
      doc.removeEventListener('keydown', this.handleShortcut);
      view?.removeEventListener('popstate', this.handlePop);
      getSearchBoxHost(this).stopVoice();
      getSearchBoxHost(this).releaseImage();
      getSearchBoxHost(this).clock.clearTimeout(getSearchBoxHost(this).timer);
      getSearchBoxHost(this).controller?.abort();
      clearFind(doc);
    });
    if (getSearchBoxHost(this).syncUrl && !getSearchBoxHost(this).value) {
      const initial = new URL(doc.location.href).searchParams.get(getSearchBoxHost(this).syncUrl);
      if (initial) getSearchBoxHost(this).value = initial;
      const page = Number(
        new URL(doc.location.href).searchParams.get(`${getSearchBoxHost(this).syncUrl}-page`),
      );
      if (getSearchBoxHost(this).page !== undefined && page > 1) getSearchBoxHost(this).page = page;
    }
  }

  formResetCallback(): void { formResetCallback(getSearchBoxHost(this)); }

  override firstUpdated(): void { firstUpdated(getSearchBoxHost(this)); }

  protected override updated(changed: PropertyValues): void { updated(getSearchBoxHost(this), changed); }

  protected override willUpdate(changed: PropertyValues): void { willUpdate(getSearchBoxHost(this), changed); }

  protected override emit<T>(
    name: string,
    detail: T,
    options: { cancelable?: boolean } = {},
  ): boolean {
    getSearchBoxHost(this).events.push({ type: `war-${name}`, detail, at: getSearchBoxHost(this).clock.now() });
    if (getSearchBoxHost(this).events.length > 50) getSearchBoxHost(this).events.shift();
    return super.emit(name, detail, options);
  }

  private readonly handlePop = (): void => handlePop(getSearchBoxHost(this));

  private readonly handleKey = (event: KeyboardEvent): void => handleKey(getSearchBoxHost(this), event);

  private readonly handleShortcut = (event: KeyboardEvent): void => handleShortcut(getSearchBoxHost(this), event);

  private readonly showTip = (event: Event): void => showTip(getSearchBoxHost(this), event);

  private readonly hideTip = (): void => hideTip(getSearchBoxHost(this));

  private renderField() { return renderField(getSearchBoxHost(this)); }

  override render() { return render(getSearchBoxHost(this)); }

  private renderPopup() { return renderPopup(getSearchBoxHost(this)); }

  private renderExtras() { return renderExtras(getSearchBoxHost(this)); }

  private renderTools() { return renderTools(getSearchBoxHost(this)); }

  private renderMeta() { return renderMeta(getSearchBoxHost(this)); }

  private renderRecovery() { return renderRecovery(getSearchBoxHost(this)); }
}
