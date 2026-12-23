import { html, type PropertyValues } from 'lit';
import { loadFeature } from '../../base/features.js';
import { ComboBoxInputMethods } from './combo-box-base-input-methods.js';

/** Text typed while the data source code is on its way is asked for when the code arrives. */
export abstract class ComboBoxSourceWaitMethods extends ComboBoxInputMethods {
  private isWaitingForSource = false;

  private isSourceAskDue = false;

  private isSourceLoadFailed = false;

  private triedText: string | undefined;

  private cancelledText: string | undefined;

  /** Cancels the pending request, including one for text typed while its code loads. */
  override cancelPending(): void {
    if (this.isWaitingForSource) this.cancelledText = this.inputValue;
    super.cancelPending();
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    super.willUpdate(changed);
    if (!this.source && (this.dataSource || this.adapter)) {
      this.isWaitingForSource = true;
      this.loadSourceCode();
    } else if (this.isWaitingForSource) {
      this.isWaitingForSource = false;
      this.isSourceAskDue = true;
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    super.updated(changed);
    if (!this.isSourceAskDue) return;
    this.isSourceAskDue = false;
    if (
      this.typed &&
      this.inputValue !== this.cancelledText &&
      (this.focused || this.open)
    )
      this.source?.input(this.inputValue, this.model.isComposing);
    this.cancelledText = this.triedText = undefined;
  }

  /** Waits for the source code once per typed text, so a failed load is tried again on the next key. */
  private loadSourceCode(): void {
    if (!this.typed || this.inputValue === this.triedText) return;
    this.triedText = this.inputValue;
    this.isSourceLoadFailed = false;
    void loadFeature(this, 'async').then((module) => {
      if (module) return;
      this.isSourceLoadFailed = true;
      this.requestUpdate();
    });
  }

  protected override renderEmpty(): unknown {
    if (!this.isWaitingForSource || !this.typed) return super.renderEmpty();
    return this.isSourceLoadFailed
      ? this.renderSourceLoadError()
      : html`<div part="loading" role="presentation">
          ${this.loadingTemplate?.() ?? this.loadingText}
        </div>`;
  }

  /** The load error of a data source, for the case where its own error view never arrived. */
  private renderSourceLoadError(): unknown {
    const retry = (): void => {
      this.triedText = undefined;
      this.requestUpdate();
    };
    const error = new Error('The data source code could not be loaded');
    return html`<div part="error" role="presentation">
      ${this.errorTemplate
        ? this.errorTemplate(error, retry)
        : html`${this.errorText}
            <button
              part="retry"
              type="button"
              tabindex="-1"
              @mousedown=${(e: Event) => e.preventDefault()}
              @click=${retry}
            >
              ${this.retryText}
            </button>`}
    </div>`;
  }
}
