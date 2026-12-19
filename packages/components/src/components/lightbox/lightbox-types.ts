import type { TemplateResult } from 'lit';
import type { PaletteName } from '@warlockcode/warui-themes';
import type { WarLightboxItem } from './lightbox-model.js';

export type WarLightboxCause =
  | 'api'
  | 'button'
  | 'keyboard'
  | 'swipe'
  | 'thumbnail'
  | 'autoplay'
  | 'trigger'
  | 'backdrop'
  | 'history';

export interface WarLightboxChangeDetail {
  index: number;
  item: WarLightboxItem;
  cause: WarLightboxCause;
}

export interface WarLightboxAction {
  id: string;
  label: string;
}

export type WarLightboxToolbarItem =
  | 'zoom'
  | 'rotate'
  | 'fullscreen'
  | 'play'
  | 'download'
  | 'original'
  | 'share'
  | 'copy'
  | 'print'
  | 'info'
  | 'help'
  | 'overview'
  | 'select'
  | 'compare';

export type WarLightboxTemplate = (
  item: WarLightboxItem,
  index: number,
) => TemplateResult | string;

export type WarLightboxLoader = (
  offset: number,
  filter: string,
) => Promise<{ items: readonly WarLightboxItem[]; hasMore: boolean }>;

export type WarLightboxPalette = PaletteName | '';
export type WarLightboxNumberFormat = Intl.NumberFormatOptions;
export type WarLightboxDateFormat = Intl.DateTimeFormatOptions;

export interface WarLightboxState {
  open: boolean;
  index: number;
  zoom: number;
  x: number;
  y: number;
  rotation: number;
  selection: number[];
  group: string;
}
