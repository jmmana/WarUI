/** Merges user `rel` tokens with the safety tokens of external links. */
export function buttonRel(
  rel: string | undefined,
  target: string | undefined,
  href: string | undefined,
  external: 'auto' | 'true' | 'false' | undefined,
  baseUrl: string,
): string | undefined {
  const tokens = new Set(rel?.split(/\s+/u).filter(Boolean));
  if (target === '_blank') tokens.add('noopener');
  if (href && external && external !== 'false') {
    let crossOrigin = external === 'true';
    try {
      const url = new URL(href, baseUrl);
      crossOrigin ||=
        /^https?:$/u.test(url.protocol) &&
        url.origin !== new URL(baseUrl).origin;
    } catch {
      // An unparsable URL is left with the caller's tokens.
    }
    if (crossOrigin) tokens.add('noreferrer');
  }
  return tokens.size ? [...tokens].join(' ') : undefined;
}

export function isButtonRouteActive(
  href: string | undefined,
  current: string | undefined,
  match: 'exact' | 'prefix',
): boolean {
  if (!href || current === undefined) return false;
  if (current === href) return true;
  return (
    match === 'prefix' && current.startsWith(`${href.replace(/\/$/u, '')}/`)
  );
}

/** Modified, non-primary, download and other-target clicks stay native. */
export function shouldRouteButtonClick(
  event: MouseEvent,
  target: string | undefined,
  download: string | undefined,
): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    (!target || target === '_self') &&
    download === undefined
  );
}

interface WarButtonSharedProps {
  label?: string;
  disabled?: boolean;
}

/** Type-safe props for a button: link attributes are errors. */
export interface WarButtonNativeProps extends WarButtonSharedProps {
  as?: 'button';
  type?: 'button' | 'submit' | 'reset';
  name?: string;
  value?: string;
  href?: never;
  target?: never;
}

/** Type-safe props for a link: button-only attributes are errors. */
export interface WarButtonLinkProps extends WarButtonSharedProps {
  as?: 'a';
  href: string;
  target?: string;
  type?: never;
  name?: never;
  value?: never;
}

export type WarButtonPolymorphicProps =
  WarButtonNativeProps | WarButtonLinkProps;
