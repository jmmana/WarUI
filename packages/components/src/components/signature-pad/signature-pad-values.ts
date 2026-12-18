import type { WarSignaturePadStylusAction } from './signature-extras.js';

/** Returns the message key of a stylus action. */
export const getActionKey = (action: WarSignaturePadStylusAction): string =>
  `signatureAction${action[0]!.toUpperCase()}${action.slice(1)}`;

export const SVG_NS = 'http://www.w3.org/2000/svg';
