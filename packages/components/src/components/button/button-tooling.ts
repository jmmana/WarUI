const TOKENS = [
  'fill',
  'foreground',
  'border',
  'border-width',
  'radius',
  'shadow',
  'gap',
  'height',
  'padding-block',
  'font-family',
  'font-size',
  'font-weight',
  'icon-size',
] as const;

export type WarButtonTokenPath = `button.${(typeof TOKENS)[number]}`;

/** `var()` reference of a WarButton design token, for CSS-in-JS libraries. */
export function warVar(path: WarButtonTokenPath): string {
  return `var(--war-button-${path.slice('button.'.length)})`;
}

export const warTokens = {
  button: Object.fromEntries(
    TOKENS.map((name) => [name, warVar(`button.${name}`)]),
  ) as Readonly<Record<(typeof TOKENS)[number], string>>,
};

/**
 * Handles every `war-button` under `root` with one listener. The value is
 * `data-value` or `value`; the id is `data-war-action` or `id`.
 */
export function delegateWarButtons(
  root: EventTarget,
  onButtonClick: (event: Event, value: string, id: string) => void,
): () => void {
  const listener = (event: Event) => {
    const button = event
      .composedPath()
      .find(
        (node): node is HTMLElement & { value?: string } =>
          node instanceof HTMLElement && node.localName === 'war-button',
      );
    if (!button) return;
    onButtonClick(
      event,
      button.dataset.value ?? button.value ?? '',
      button.dataset.warAction ?? button.id,
    );
  };
  root.addEventListener('war-click', listener);
  return () => root.removeEventListener('war-click', listener);
}
