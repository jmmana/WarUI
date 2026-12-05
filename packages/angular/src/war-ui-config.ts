import { InjectionToken, type Provider } from '@angular/core';

export interface WarUIConfigOptions {
  size?: string;
  variant?: string;
  color?: string;
  locale?: string;
  respectReducedMotion?: boolean;
  tagPrefix?: string;
  i18n?: Readonly<Record<string, string | undefined>>;
}

export const WAR_UI_CONFIG = new InjectionToken<WarUIConfigOptions>(
  'WAR_UI_CONFIG',
);

/** Provides WarUI configuration defaults (`size`, `variant`, `color`, `locale`, `i18n`, `respectReducedMotion`, `tagPrefix`). */
export function provideWarUI(options: WarUIConfigOptions): Provider {
  return { provide: WAR_UI_CONFIG, useValue: options };
}
