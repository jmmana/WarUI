import { html, nothing, type TemplateResult } from 'lit';

export interface Chip {
  value: unknown;
  option: unknown;
  label: string;
  locked: boolean;
}

export interface ChipSettings {
  chips: readonly Chip[];
  /** Chips shown before collapsing into `+N`; 0 shows all. */
  max: number;
  expanded: boolean;
  readonly: boolean;
  tabbable: boolean;
  /** Chip waiting for a second Backspace. */
  armed: unknown;
  rtl: boolean;
  removeLabel: (label: string) => string;
  moreLabel: (count: number) => string;
  render: (option: unknown, label: string, remove: () => void) => unknown;
  /** Custom content of the `+N` button. */
  overflow?: ((count: number, options: unknown[]) => unknown) | undefined;
  overflowLabel: (count: number) => string;
  remove: (value: unknown, source: 'pointer' | 'keyboard') => void;
  expand: () => void;
  /** When present `+N` opens a popover listing the hidden chips. */
  popover?: { open: boolean; toggle: () => void; close: () => void };
  focusTrigger: () => void;
  /** Present when chips can be reordered. */
  move?: (from: number, to: number) => void;
}

/** Arrows walk the chips, Delete and Backspace remove the focused one. */
function onKey(event: KeyboardEvent, chip: Chip, settings: ChipSettings) {
  const button = event.currentTarget as HTMLElement;
  const buttons = [
    ...(button.getRootNode() as ShadowRoot).querySelectorAll<HTMLElement>(
      '[part=tag-remove]',
    ),
  ];
  const at = buttons.indexOf(button);
  if (event.key === 'Escape') {
    event.preventDefault();
    settings.focusTrigger();
    return;
  }
  const back = settings.rtl ? 'ArrowRight' : 'ArrowLeft';
  const forward = settings.rtl ? 'ArrowLeft' : 'ArrowRight';
  if (settings.move && event.altKey) {
    const from = settings.chips.indexOf(chip);
    const to =
      getMovedIndex(event, back, from, forward, settings);
    if (to === undefined) return;
    event.preventDefault();
    settings.move(from, to);
    const root = button.getRootNode() as ShadowRoot;
    // The chips re-render first; focus then follows the moved one.
    setTimeout(() =>
      root
        .querySelectorAll<HTMLElement>('[part=tag-remove]')
        [Math.max(0, Math.min(settings.chips.length - 1, to))]?.focus(),
    );
    return;
  }
  if (event.key === back) buttons[at - 1]?.focus();
  else if (event.key === forward) {
    if (buttons[at + 1]) buttons[at + 1]!.focus();
    else settings.focusTrigger();
  } else if (event.key === 'Delete' || event.key === 'Backspace') {
    const next = buttons[at + 1] ?? buttons[at - 1];
    settings.remove(chip.value, 'keyboard');
    if (next) next.focus();
    else settings.focusTrigger();
  } else return;
  event.preventDefault();
}

/** Returns the index a chip moves to for the pressed key, or undefined. */
function getMovedIndex(event: KeyboardEvent, back: string, from: number, forward: string, settings: ChipSettings) {
  return event.key === back
    ? from - 1
    : event.key === forward
      ? from + 1
      : event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? settings.chips.length - 1
          : undefined;
}

export function renderChips(settings: ChipSettings) {
  const { chips, max, expanded, readonly } = settings;
  const shown = max > 0 && !expanded ? chips.slice(0, max) : chips;
  const hidden = chips.length - shown.length;
  return html`<span part="tags" role="list">
    ${shown.map(
      (chip) =>
        renderChipItem(settings, chip, chips, readonly),
    )}
    ${
      hidden
        ? renderOverflowMore(settings, chips, max, hidden, readonly)
        : nothing
    }
  </span>`;
}

/** Renders the overflow button with its popover of hidden chips. */
function renderOverflowMore(settings: ChipSettings, chips: readonly Chip[], max: number, hidden: number, readonly: boolean): TemplateResult {
  return html`<span
            class="more-wrap"
            @focusout=${(event: FocusEvent) => {
      const wrap = event.currentTarget as HTMLElement;
      if (!wrap.contains(event.relatedTarget as Node))
        settings.popover?.close();
    } }
            @keydown=${(event: KeyboardEvent) => {
      if (event.key !== 'Escape' || !settings.popover?.open) return;
      event.preventDefault();
      event.stopPropagation();
      settings.popover.close();
      (event.currentTarget as HTMLElement)
        .querySelector<HTMLElement>('[part=more]')
        ?.focus();
    } }
            ><button
              part="more"
              type="button"
              title=${chips
      .slice(max)
      .map((chip) => chip.label)
      .join(', ')}
              aria-label=${settings.overflowLabel(hidden)}
              aria-haspopup=${settings.popover ? 'true' : nothing}
              aria-expanded=${settings.popover ? String(settings.popover.open) : nothing}
              @click=${settings.popover?.toggle ?? settings.expand}
            >
              ${settings.overflow
      ? settings.overflow(
        hidden,
        chips.slice(max).map((chip) => chip.option)
      )
      : settings.moreLabel(hidden)}
            </button>
            ${settings.popover?.open
      ? renderOverflowPopover(chips, max, readonly, settings)
      : nothing}</span
          >`;
}

/** Renders one removable tag chip. */
function renderChipItem(settings: ChipSettings, chip: Chip, chips: readonly Chip[], readonly: boolean): TemplateResult {
  return html`<span
          part="tag"
          role="listitem"
          ?data-armed=${settings.armed === chip.value}
          title=${chip.label}
          draggable=${settings.move ? 'true' : nothing}
          @dragstart=${(event: DragEvent) => event.dataTransfer?.setData(
    'text/plain',
    String(chips.indexOf(chip))
  )}
          @dragover=${(event: DragEvent) => settings.move && event.preventDefault()}
          @drop=${(event: DragEvent) => {
      const from = event.dataTransfer?.getData('text/plain');
      if (!settings.move || !from) return;
      event.preventDefault();
      settings.move(Number(from), chips.indexOf(chip));
    } }
        >
          <span class="tag-text" dir="auto"
            >${settings.render(chip.option, chip.label, () => settings.remove(chip.value, 'pointer')
    )}</span
          >
          ${readonly || chip.locked
      ? nothing
      : html`<button
                  part="tag-remove"
                  type="button"
                  tabindex=${settings.tabbable ? nothing : '-1'}
                  aria-label=${settings.removeLabel(chip.label)}
                  @click=${() => settings.remove(chip.value, 'pointer')}
                  @keydown=${(event: KeyboardEvent) => onKey(event, chip, settings)}
                >
                  ×
                </button>`}
        </span>`;
}

/** Renders the popover list of the hidden chips. */
function renderOverflowPopover(chips: readonly Chip[], max: number, readonly: boolean, settings: ChipSettings): TemplateResult {
  return html`<span part="overflow-popover" role="list"
                    >${chips
      .slice(max)
      .map(
        (chip) => html`<span part="tag" role="listitem"
                            ><span class="tag-text">${chip.label}</span>${readonly || chip.locked
            ? nothing
            : html`<button
                                    part="tag-remove"
                                    type="button"
                                    aria-label=${settings.removeLabel(chip.label)}
                                    @click=${() => settings.remove(chip.value, 'pointer')}
                                  >
                                    ×
                                  </button>`}</span
                          >`
      )}</span
                  >`;
}
