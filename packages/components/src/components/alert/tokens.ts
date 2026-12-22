/** Public custom properties of `war-alert` with their purpose. */
export const WAR_ALERT_TOKENS: Readonly<Record<string, string>> = {
  '--war-alert-background': 'Surface color',
  '--war-alert-foreground': 'Text color',
  '--war-alert-border-color': 'Border color',
  '--war-alert-icon-color': 'Icon color',
  '--war-alert-border-width': 'Border width',
  '--war-alert-radius': 'Corner radius',
  '--war-alert-padding': 'Inner padding',
  '--war-alert-gap': 'Gap between regions',
  '--war-alert-font-size': 'Font size',
  '--war-alert-icon-size': 'Icon size',
  '--war-alert-shadow': 'Box shadow',
  '--war-alert-accent-width': 'Accent bar width',
  '--war-alert-duration': 'Transition duration',
  '--war-alert-easing': 'Transition easing',
  '--war-alert-touch-target': 'Minimum size of close and action targets',
  '--war-alert-print-background': 'Surface color on paper',
  '--war-alert-print-foreground': 'Text color on paper',
};

/** A token package: custom property name to value. */
export type WarAlertTheme = { [token: string]: string };

const tokenName = (name: string): string =>
  name.startsWith('--') ? name : `--war-alert-${name}`;

/** `{ error: { background } }` becomes `--war-alert-error-background`. @exception default-path */
export function severityTokenPackage(
  severity: string,
  tokens: WarAlertTheme | undefined,
): WarAlertTheme {
  const out: WarAlertTheme = {};
  for (const [key, value] of Object.entries(tokens ?? {}))
    out[`--war-alert-${severity}-${key}`] = value;
  return out;
}

/** Applies a package on an element and returns the applied names. */
export function setTokens(
  element: HTMLElement,
  theme: WarAlertTheme,
  previous: readonly string[] = [],
): string[] {
  const next = new Map(
    Object.entries(theme).map(([name, value]) => [tokenName(name), value]),
  );
  for (const name of previous)
    if (!next.has(name)) element.style.removeProperty(name);
  for (const [name, value] of next)
    if (element.style.getPropertyValue(name) !== value)
      element.style.setProperty(name, value);
  return [...next.keys()];
}

export function inspectAlertTokens(
  element: Element,
): { name: string; description: string; value: string }[] {
  const style = element.ownerDocument.defaultView?.getComputedStyle(element);
  return Object.entries(WAR_ALERT_TOKENS).map(([name, description]) => ({
    name,
    description,
    value: style?.getPropertyValue(name).trim() ?? '',
  }));
}
