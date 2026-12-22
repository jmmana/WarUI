import { LocalizeController } from '../../controllers/localize-controller.js';
import { iconButtonMessages } from './icon-button-i18n.js';
import { type WarIconButtonErrorDetail, type WarIconState } from './icon-button-types.js';
import { effectiveLocale, t, badgeText } from './icon-button-locale.js';
import { getIconButtonHost } from './icon-button-host.js';
import { setFact, syncStates, iconState, form, formDisabledCallback, play } from './icon-button-state.js';
import { WarElement } from '../../base/war-element.js';

/** Holds the runtime state, localisation helpers and read-only accessors of the icon button. */
export class IconButtonStateBase extends WarElement {
  protected burst: string[] = [];

  protected changeLog: string[] = [];

  protected hadFocus = false;

  protected pendingFocus: FocusOptions | undefined;

  protected pendingClick = false;

  /** Handler run after a click; a returned promise puts the button in a busy state and drives success/error feedback. */
  action: (() => unknown) | undefined;

  protected lastClick = 0;

  protected suppressClick = false;

  protected timers: Record<string, ReturnType<typeof setTimeout> | undefined> =
    {};

  protected repeatCount = 0;

  protected readonly localize = new LocalizeController(this, iconButtonMessages);

  protected readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;

  protected requestKey = '';

  protected token = 0;

  protected animationRun = 0;

  protected pendingError: WarIconButtonErrorDetail | undefined;

  protected stopWidth: (() => void) | undefined;

  protected stopVisible: (() => void) | undefined;

  protected fontSheet: CSSStyleSheet | undefined;

  protected missingNode: Element | null | undefined;

  protected stopMessages: (() => void) | undefined;

  /** Locale used for texts and formats. */
  protected get effectiveLocale(): string { return effectiveLocale(getIconButtonHost(this)); }

  /** A built-in text in the effective locale (pseudo-localised in test mode). */
  protected t(key: string, values?: Record<string, string | number>): string { return t(getIconButtonHost(this), key, values); }

  protected get badgeText(): string { return badgeText(getIconButtonHost(this)); }

  protected facts = { hovered: false, focused: false };

  protected shownStates = '';

  protected slotWatch: MutationObserver | undefined;

  protected setFact(name: 'hovered' | 'focused', on: boolean): void { setFact(getIconButtonHost(this), name, on); }

  /** Mirrors hovered/selected/focused/disabled/loading/empty to `:state()` and `data-state`. @exception default-path */
  protected syncStates(): void { syncStates(getIconButtonHost(this)); }

  /** Read-only icon state. */
  get iconState(): WarIconState { return iconState(getIconButtonHost(this)); }

  get form(): HTMLFormElement | null { return form(getIconButtonHost(this)); }

  formDisabledCallback(disabled: boolean): void { formDisabledCallback(getIconButtonHost(this), disabled); }

  /** Replays the animation preset once. Returns `false` when there is none or motion is reduced. */
  play(): boolean { return play(getIconButtonHost(this)); }
}
