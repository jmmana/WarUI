import type { WarButton } from './war-button.js';
import { renderButtonContents, renderButtonExtras, renderButtonTail } from './button-render.js';
import type { PropertyDeclarations } from 'lit';
import { html } from 'lit';
import { loadFeature } from '../../base/features.js';
import type { WarButtonStateSnapshot } from './button-state.js';
import type * as AsChild from './features/as-child.js';
import type * as Click from './features/click.js';
import type * as Element from './features/href.js';
import type * as Intent from './features/intent.js';
import type * as Locale from './features/locale.js';
import type * as State from './features/state.js';
import type * as Type from './features/type.js';
import type * as Variant from './features/variant.js';
import type { WarButtonVisualVariant } from './war-button.js';
import { WarElement } from '../../base/war-element.js';



/** What `getState()` reports before any state feature has loaded. */
const IDLE_STATE: WarButtonStateSnapshot = {
  disabled: false,
  softDisabled: false,
  loading: false,
  cooldown: false,
  feedback: undefined,
  readOnly: false,
  selected: false,
  state: 'idle',
  spinnerVisible: false,
};

/** Public methods, accessors and render of the button. */
export class ButtonBaseApi extends WarElement {
  declare private isPending: boolean;
  declare private isDisabledByForm: boolean;
  declare private requestedState:
    'idle' | 'loading' | 'success' | 'error' | undefined;
  /** The host `dir` attribute, observed so a direction set later loads the dir feature. */
  declare private hostDir: string | undefined;

  static override properties: PropertyDeclarations = {
  isPending: { state: true },
  isDisabledByForm: { state: true },
  requestedState: { state: true },
  hostDir: { attribute: 'dir' },
  };

  constructor() {
    super();
    this.isPending = false;
    this.isDisabledByForm = false;
  }

  /** Resolved visual variant after legacy mapping, appearance fallback, and validation. */
  get resolvedVariant(): WarButtonVisualVariant {
    return (
      this.feature<typeof Variant>('variant')?.resolveVariant(this as unknown as WarButton) ?? 'solid'
    );
  }

  /** Resolved semantic intent after custom registration, legacy tone/variant mapping, and fallback. */
  get resolvedIntent(): string {
    return (
      this.feature<typeof Intent>('intent')?.resolveIntent(this as unknown as WarButton) ?? 'primary'
    );
  }

  /** `locale` when valid, otherwise the inherited `lang`. */
  get resolvedLocale(): string | undefined {
    return this.feature<typeof Locale>('locale')?.resolveLocale(this as unknown as WarButton);
  }

  /** The form owner: the `form` attribute target or the closest form. */
  get form(): HTMLFormElement | null {
    return (
      this.feature<typeof Type>('type')?.getForm(this as unknown as WarButton) ?? this.closest('form')
    );
  }

  /**
   * Records that a disabled fieldset or form disables the button.
   * @exception Core exception: the browser reads form-associated callbacks from the prototype when the element is defined and calls it synchronously, so it cannot be added by a lazy module.
   */
  formDisabledCallback(disabled: boolean): void {
    this.isDisabledByForm = disabled;
  }

  /** Clicks the element that carries the button semantics. */
  override click(): void {
    (
      this.feature<typeof AsChild>('asChild')?.getControl(this as unknown as WarButton) ??
      this.renderRoot?.querySelector<HTMLElement>('[part=base]')
    )?.click();
  }

  /** The element that carries the button semantics. */
  get control(): HTMLElement | null {
    return (
      this.feature<typeof AsChild>('asChild')?.getControl(this as unknown as WarButton) ??
      this.renderRoot?.querySelector<HTMLElement>('[part=base]') ??
      null
    );
  }

  /** Serialisable snapshot of the current interaction state. */
  getState(): WarButtonStateSnapshot {
    return (
      this.feature<typeof State>('state')?.getState(this as unknown as WarButton) ?? { ...IDLE_STATE }
    );
  }

  /** Moves to a state programmatically; returns false when vetoed. */
  setState(state: 'idle' | 'loading' | 'success' | 'error'): boolean {
    return (
      this.feature<typeof State>('state')?.setState(this as unknown as WarButton, state) ??
      ((this.requestedState = state), true)
    );
  }

  /** Cancels timers and pending work and returns to idle. */
  reset(): void {
    this.feature<typeof State>('state')?.applyReset(this as unknown as WarButton);
  }

  /** Activates through every guard; resolves whether the action ran at once. */
  async activate(): Promise<boolean> {
    return (
      (await loadFeature<typeof Click>(this as unknown as WarButton, 'click'))?.handleActivateRequest(
        (this as unknown as WarButton),
      ) ?? false
    );
  }

  /** Reproduces the full press lifecycle, then activates. */
  async press(): Promise<boolean> {
    return (
      (await loadFeature<typeof Click>(this as unknown as WarButton, 'click'))?.handlePressRequest(
        (this as unknown as WarButton),
      ) ?? false
    );
  }

  override render() {
    const featureButton = this as unknown as WarButton;
    const featureContents = renderButtonContents(featureButton);
    const featureExtras = renderButtonExtras(featureButton);
    const featureTail = renderButtonTail(featureButton);
    return (
      this.feature<typeof AsChild>('asChild')?.render(this as unknown as WarButton) ??
      this.feature<typeof Element>('href')?.render(
        (this as unknown as WarButton),
        featureContents,
        featureExtras,
        featureTail,
      ) ??
      this.feature<typeof Element>('as')?.render(
        (this as unknown as WarButton),
        featureContents,
        featureExtras,
        featureTail,
      ) ??
      html`${this.renderFeature('responsive')}<button
          part="base"
          type="button"
          data-variant="solid"
          data-intent="primary"
          data-size="md"
          data-density="comfortable"
          data-shape="default"
          data-content-align="center"
          data-overflow="visible"
          data-dir="ltr"
          data-state="idle"
          data-spinner-placement="start"
          aria-busy="false"
          aria-disabled="false"
        >
          ${featureContents}${featureExtras}</button
        >${featureTail}`
    );
  }
}
