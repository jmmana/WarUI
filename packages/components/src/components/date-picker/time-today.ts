import { formatTwoDigits } from './time-clock.js';

/** The local day of a moment, `YYYY-MM-DD`. */
export const formatIsoDay = (at: Date): string =>
  `${at.getFullYear()}-${formatTwoDigits(at.getMonth() + 1)}-${formatTwoDigits(at.getDate())}`;
