import { WarUITestMode, isDevMode } from '../../base/dev-warn.js';

export type WarAccordionTestIds = 'auto' | 'always' | 'never';
export type WarAccordionEnvironment = 'development' | 'test' | 'production';

let provider: WarAccordionTestIds = 'auto';
/** Global (provider level) setting; a component level value overrides it. */
export function setWarTestIds(mode: WarAccordionTestIds): void {
  provider = mode;
}
export function getWarTestIds(): WarAccordionTestIds {
  return provider;
}

/**
 * Detection order: component setting, provider setting, `globalThis.WARUI_TEST_IDS`,
 * the simulated environment, then development or test mode. Production emits nothing.
 */
export function resolveTestIds(
  component: WarAccordionTestIds,
  environment?: WarAccordionEnvironment,
): boolean {
  if (component !== 'auto') return component === 'always';
  if (provider !== 'auto') return provider === 'always';
  const flag = (globalThis as { WARUI_TEST_IDS?: unknown }).WARUI_TEST_IDS;
  if (typeof flag === 'boolean') return flag;
  if (environment) return environment !== 'production';
  return isDevMode() || WarUITestMode.instantTransitions;
}
