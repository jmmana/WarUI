import { palettes } from '@warlockcode/warui-themes';
import { html, type PropertyValues } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import { WarTextBox } from '../text-box/war-text-box.js';
import type { MaskSlot, MaskState } from './mask-engine.js';
import type { WarMaskedInputState, WarMaskedInputDetail } from './masked-input-types.js';
import { getMaskedInputHost } from './masked-input-host.js';
import { segments, pseudo, formattedDate, spec, guard, retry, maskFor, slotsFor, run, clean, rewrites, shape, serialise } from './masked-input-format.js';
import { rawValue, typedValue, completion, describeMask, exampleValue, restoreDraft, locked, tick } from './masked-input-value.js';
import { onKey, onPaste, onCopy } from './masked-input-keyboard.js';
import { place } from './masked-input-lifecycle.js';
import { renderExtras } from './masked-input-render.js';

/** Campos privados, ciclo de vida de Lit, formato y renderizado de `WarMaskedInput`. */
export class MaskedInputBaseLifecycle extends WarTextBox {
  private readonly i18n = new LocalizeController(this);

  private lastEdit = -Infinity;

  private stepping = false;

  private lastState: WarMaskedInputState = 'empty';

  private log: string[] = [];

  private stats = { focus: 0, blur: 0, complete: 0, reject: 0 };

  private change = '';

  private failure = '';

  private revealTimer?: ReturnType<typeof setTimeout>;

  private lockTimer?: ReturnType<typeof setInterval>;

  private feedbackTimer?: ReturnType<typeof setTimeout>;

  private committedText = '';

  private restored = false;

  private wired = false;

  override connectedCallback(): void {
    super.connectedCallback();
    if (getMaskedInputHost(this).lockedUntil) this.requestUpdate('lockedUntil');
    if (getMaskedInputHost(this).wired || !this.renderRoot) return;
    getMaskedInputHost(this).wired = true;
    const root = this.renderRoot as ShadowRoot;
    root.addEventListener(
      'keydown',
      (e) => getMaskedInputHost(this).onKey(e as KeyboardEvent),
      true,
    );
    root.addEventListener(
      'paste',
      (e) => getMaskedInputHost(this).onPaste(e as ClipboardEvent),
      true,
    );
    for (const type of ['copy', 'cut'])
      root.addEventListener(
        type,
        (e) => getMaskedInputHost(this).onCopy(e as ClipboardEvent),
        true,
      );
  }

  override disconnectedCallback(): void {
    clearTimeout(getMaskedInputHost(this).revealTimer);
    clearTimeout(getMaskedInputHost(this).feedbackTimer);
    clearInterval(getMaskedInputHost(this).lockTimer);
    getMaskedInputHost(this).lockTimer = undefined;
    super.disconnectedCallback();
  }

  protected override willUpdate(changed: PropertyValues): void {
    if (getMaskedInputHost(this).secret) {
      this.type = 'password';
      this.revealable = true;
      this.autocomplete ||= 'off';
    }
    if (getMaskedInputHost(this).spec) {
      this.inputMode ||= getMaskedInputHost(this).spec?.inputMode ?? '';
      this.autocomplete ||= getMaskedInputHost(this).spec?.autocomplete ?? '';
      if (getMaskedInputHost(this).preset === 'currency' && !this.prefixText && !this.suffixText)
        this.prefixText = getMaskedInputHost(this).currency;
      if (getMaskedInputHost(this).preset === 'unit' && getMaskedInputHost(this).unit) this.suffixText = getMaskedInputHost(this).unit;
    }
    super.willUpdate(changed);
    const formats = [
      'mask',
      'masks',
      'preset',
      'country',
      'idType',
      'decimals',
      'groups',
      'blocks',
      'maskDefinitions',
    ];
    if (formats.some((name) => changed.has(name)) && this.value)
      this.write(this.value);
    if (changed.has('lockedUntil') && getMaskedInputHost(this).locked) {
      this.readonly = true;
      clearInterval(getMaskedInputHost(this).lockTimer);
      getMaskedInputHost(this).lockTimer = setInterval(getMaskedInputHost(this).tick, 1000);
      getMaskedInputHost(this).tick();
    }
  }

  protected override updated(changed: PropertyValues): void {
    super.updated(changed);
    getMaskedInputHost(this).restoreDraft();
    const input = this.inputElement;
    if (!input) return;
    const state = getMaskedInputHost(this).completion;
    if (state !== getMaskedInputHost(this).lastState) {
      getMaskedInputHost(this).lastState = state;
      this.dataset['completion'] = state;
      if (state === 'complete') {
        getMaskedInputHost(this).stats.complete++;
        if (getMaskedInputHost(this).announceLevel !== 'off') getMaskedInputHost(this).spoken = 'maskedInputComplete';
        getMaskedInputHost(this).emit<WarMaskedInputDetail>('complete', {
          value: this.value,
          raw: getMaskedInputHost(this).rawValue,
          typed: getMaskedInputHost(this).typedValue,
        });
      }
    }
    if (this.revealed && getMaskedInputHost(this).revealTimeout) {
      getMaskedInputHost(this).revealTimer ??= setTimeout(() => {
        getMaskedInputHost(this).revealTimer = undefined;
        this.revealed = false;
      }, getMaskedInputHost(this).revealTimeout);
    }
    if (getMaskedInputHost(this).autoWidth)
      input.size = Math.max(4, this.slotsFor().length || this.value.length);
    if (getMaskedInputHost(this).describe)
      input.setAttribute(
        'aria-description',
        `${getMaskedInputHost(this).describeMask()}. Example ${getMaskedInputHost(this).exampleValue()}`,
      );
    if (getMaskedInputHost(this).ghost || getMaskedInputHost(this).layout) this.place(input);
    if (getMaskedInputHost(this).palette)
      palettes[
        getMaskedInputHost(this).palette === 'categorical'
          ? 'okabe-ito'
          : getMaskedInputHost(this).palette === 'diverging'
            ? 'orange-blue'
            : 'blues'
      ].colors.forEach((color, index) =>
        this.style.setProperty(`--war-palette-${index + 1}`, color),
      );
  }

  private place(input: HTMLInputElement): void { place(getMaskedInputHost(this), input); }

  private renderExtras() { return renderExtras(getMaskedInputHost(this)); }

  override render() {
    return html`${super.render()}${this.renderExtras()}`;
  }

  /** Name, value, position and state of every editable position. */
  segments(): { position: number; setSize: number; name: string; value: string; state: 'filled' | 'current' | 'empty'; }[] { return segments(getMaskedInputHost(this)); }

  private pseudo(text: string): string { return pseudo(getMaskedInputHost(this), text); }

  private formattedDate(): string { return formattedDate(getMaskedInputHost(this)); }

  /** Runs a host or preset function without letting it break the field. */
  private guard<T>(run: () => T, fallback: T): T { return guard<T>(getMaskedInputHost(this), run, fallback); }

  retry(): void { retry(getMaskedInputHost(this)); }

  /** The pattern in use for the given text. */
  maskFor(text = this.value): string { return maskFor(getMaskedInputHost(this), text); }

  private slotsFor(text = this.value): MaskSlot[] { return slotsFor(getMaskedInputHost(this), text); }

  private run(text: string, caret = text.length): MaskState { return run(getMaskedInputHost(this), text, caret); }

  private clean(text: string): string { return clean(getMaskedInputHost(this), text); }

  protected override shape(input: HTMLInputElement): string { return shape(getMaskedInputHost(this), input); }

  protected override reject(rejected: number): void {
    getMaskedInputHost(this).stats.reject++;
    super.reject(rejected);
    if (!getMaskedInputHost(this).feedbackAnimation) return;
    this.setAttribute('data-feedback', getMaskedInputHost(this).feedbackAnimation);
    clearTimeout(getMaskedInputHost(this).feedbackTimer);
    getMaskedInputHost(this).feedbackTimer = setTimeout(
      () => this.removeAttribute('data-feedback'),
      300,
    );
  }

  protected override write(next: string): void {
    super.write(
      next && getMaskedInputHost(this).rewrites ? this.run(this.clean(next)).display : next,
    );
  }

  private serialise(typed: unknown): string { return serialise(getMaskedInputHost(this), typed); }
}
