

export { resolveButtonRel } from '../../functions/misc/resolve-button-rel.js';
export { isButtonRouteActive } from '../../functions/misc/is-button-route-active.js';
export { isButtonRouteClick } from '../../functions/misc/is-button-route-click.js';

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

// Names published in 2.0.0.
export { resolveButtonRel as buttonRel } from '../../functions/misc/resolve-button-rel.js';
export { isButtonRouteClick as shouldRouteButtonClick } from '../../functions/misc/is-button-route-click.js';
