/** Native, stateless subset for dense cells. Install the accompanying CSS once. */
export interface WarButtonLiteOptions {
  label: string;
  variant?: 'solid' | 'outlined' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  value?: string;
  name?: string;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  keepFocusable?: boolean;
  onClick?: (event: MouseEvent) => void;
}

export const warButtonLiteCss = `
@layer war.components {
  .war-button-lite {
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-block-size: var(--war-button-height, 2.5rem);
    min-inline-size: 24px;
    padding: var(--war-button-padding-block, 0.5rem) var(--war-button-padding-inline, 1rem);
    border: var(--war-button-border-width, 1px) solid var(--war-button-border, var(--war-color-primary));
    border-radius: var(--war-button-radius, var(--war-radius-md));
    background: var(--war-button-fill, var(--war-color-primary));
    color: var(--war-button-foreground, var(--war-color-on-primary));
    font: inherit;
    font-weight: var(--war-font-weight-semibold);
    touch-action: manipulation;
    cursor: pointer;
  }
  .war-button-lite[data-size="sm"] { min-block-size: 2rem; }
  .war-button-lite[data-size="lg"] { min-block-size: 3rem; }
  .war-button-lite[data-variant="outlined"], .war-button-lite[data-variant="ghost"] {
    background: var(--war-color-surface);
    color: var(--war-color-primary);
  }
  .war-button-lite[data-variant="ghost"] { border-width: 0; }
  .war-button-lite:focus-visible {
    outline: var(--war-focus-width, 2px) solid var(--war-color-focus-ring);
    outline-offset: 2px;
  }
  .war-button-lite:disabled, .war-button-lite[aria-disabled="true"] { opacity: var(--war-disabled-opacity, 0.5); }
}`;

/** Creates exactly one native element. No registration, reactive state or icon loader. */
export function warButtonLite(
  doc: Document,
  options: WarButtonLiteOptions,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.className = 'war-button-lite';
  button.setAttribute('part', 'base');
  button.textContent = options.label;
  button.type = options.type ?? 'button';
  button.dataset.variant = options.variant ?? 'solid';
  button.dataset.size = options.size ?? 'md';
  button.value = options.value ?? '';
  button.name = options.name ?? '';
  button.disabled = Boolean(options.disabled && !options.keepFocusable);
  if (options.disabled) button.setAttribute('aria-disabled', 'true');
  button.addEventListener('click', (event) => {
    if (button.disabled || button.getAttribute('aria-disabled') === 'true') {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    options.onClick?.(event);
  });
  return button;
}
