import { type PropertyValues } from 'lit';
import type { MessageValues } from '@warlockcode/warui-core';
import type { WarCopySource, WarCopySuccessDetail, Target, Later, Plan } from './copy-button-types.js';
import type { WarCopyButton } from './war-copy-button.js';

/** Private methods of WarCopyButton. */
export interface CopyButtonHostMethods {
  willUpdate(changed: PropertyValues<WarCopyButton>): void;
  safeEmit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  t(key: string, values?: MessageValues): string;
  say(text: string): void;
  read(): { raw: Later<string>; source: WarCopySource; };
  resolve(source: Target): Element;
  write(plan: Plan): Promise<Pick<WarCopySuccessDetail, "method" | "degraded">>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
}
