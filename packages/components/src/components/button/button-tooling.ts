import { loadClassFeature, type WarFeatures } from '../../base/features.js';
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
export function createWarButtonDelegation(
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
  // Delegated listeners sit on an ancestor, so the buttons' activation
  // feature (which emits `war-click`) is loaded here.
  const ctor = globalThis.customElements?.get('war-button');
  if (ctor) void loadClassFeature(ctor as { features?: WarFeatures }, 'click');
  root.addEventListener('war-click', listener);
  return () => root.removeEventListener('war-click', listener);
}

export interface WarButtonThemeDefinition {
  /** Value of `data-war-theme` for the `data-attribute` selector, or the class name. */
  name: string;
  /** Token values, for example `{ fill: '#2563eb', radius: '0.5rem' }`. */
  tokens: Partial<Record<(typeof TOKENS)[number], string>>;
  /** Overrides for dark mode. */
  dark?: WarButtonThemeDefinition['tokens'];
}

/**
 * Compiles a theme to plain CSS custom properties. The output needs no
 * JavaScript at run time and no inline styles, so it suits a strict CSP.
 */
export function buildThemeCss(
  theme: WarButtonThemeDefinition,
  options: {
    selector?: 'root' | 'data-attribute' | 'class';
    includeDark?: boolean;
  } = {},
): string {
  const selector =
    options.selector === 'data-attribute'
      ? `[data-war-theme='${theme.name}']`
      : options.selector === 'class'
        ? `.${theme.name}`
        : ':root';
  const block = (
    head: string,
    tokens: WarButtonThemeDefinition['tokens'],
  ): string => {
    const lines = TOKENS.filter((name) => tokens[name] !== undefined).map(
      (name) => `  --war-button-${name}: ${tokens[name]};`,
    );
    return lines.length ? `${head} {\n${lines.join('\n')}\n}\n` : '';
  };
  let css = block(selector, theme.tokens);
  if (options.includeDark !== false && theme.dark)
    css += `@media (prefers-color-scheme: dark) {\n${block(selector, theme.dark)
      .split('\n')
      .map((line) => (line ? `  ${line}` : line))
      .join('\n')}}\n`;
  return css;
}

type AddVariant = (name: string, selector: string) => void;

export interface WarTailwindPreset {
  theme: {
    extend: {
      colors: Record<string, string>;
      borderRadius: Record<string, string>;
    };
  };
  plugins: ((api: { addVariant: AddVariant }) => void)[];
}

/**
 * A Tailwind preset: WarUI tokens as theme values and the variants
 * `war-loading:`, `war-disabled:`, `war-pressed:` and `war-intent-<name>:`,
 * which read the attributes of the button. Plain object, no Tailwind import.
 */
export function warTailwindPreset(
  intents: readonly string[] = [
    'primary',
    'secondary',
    'success',
    'warning',
    'danger',
    'info',
  ],
): WarTailwindPreset {
  return {
    theme: {
      extend: {
        colors: Object.fromEntries(
          [
            'primary',
            'secondary',
            'success',
            'warning',
            'danger',
            'info',
            'surface',
          ].map((name) => [`war-${name}`, `var(--war-color-${name})`]),
        ),
        borderRadius: Object.fromEntries(
          ['sm', 'md', 'lg'].map((size) => [
            `war-${size}`,
            `var(--war-radius-${size})`,
          ]),
        ),
      },
    },
    plugins: [
      ({ addVariant }) => {
        addVariant('war-loading', "&[data-war-state='loading']");
        addVariant('war-disabled', "&[data-war-state='disabled']");
        addVariant('war-pressed', "&[pressed='true']");
        for (const intent of intents)
          addVariant(`war-intent-${intent}`, `&[intent='${intent}']`);
      },
    ],
  };
}

/** Public name of `createWarButtonDelegation`. */
export const delegateWarButtons = createWarButtonDelegation;
