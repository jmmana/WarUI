

export { applyPartClasses } from '../../functions/dom/apply-part-classes.js';
export interface WarButtonClasses {
  root?: string;
  label?: string;
  startIcon?: string;
  endIcon?: string;
  spinner?: string;
}

export const PART_SELECTORS: Record<keyof WarButtonClasses, string> = {
  root: '[part="base"]',
  label: '[part="label"]',
  startIcon: '[part="start"]',
  endIcon: '[part="end"]',
  spinner: '[part="spinner"]',
};
