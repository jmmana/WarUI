import type { MessageValues } from '@warlockcode/warui-core';
import type { WarLightboxItem, WarLightboxView } from '../lightbox-model.js';
import type { WarLightboxCause } from '../war-lightbox.js';

/**
 * Members of WarLightbox shared with its feature modules.
 */
export interface LightboxInternals {
  readonly slides: readonly WarLightboxItem[];
  readonly current: WarLightboxItem | undefined;
  readonly language: string;
  readonly counterText: string;
  readonly view: WarLightboxView;
  readonly stageBox: DOMRect | undefined;
  showInfo: boolean | null;
  panel: 'overview' | 'help' | 'menu' | null;
  printing: boolean;
  text(key: string, values?: MessageValues): string;
  digits(value: number): string;
  name(index: number): string;
  thumb(item: WarLightboxItem): string;
  source(index: number): string;
  format(value: unknown): string;
  send(name: string, detail: Record<string, unknown>): boolean;
  goTo(index: number, cause?: WarLightboxCause): boolean;
  requestUpdate(): void;
}
