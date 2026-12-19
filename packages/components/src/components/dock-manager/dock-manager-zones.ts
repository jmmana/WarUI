import { type DockZone } from '@warlockcode/warui-core/dock/docking';

export const str = (value: unknown, fallback = ''): string =>
  typeof value === 'string' ? value : fallback;

export const ZONES: DockZone[] = ['top', 'left', 'center', 'right', 'bottom'];
