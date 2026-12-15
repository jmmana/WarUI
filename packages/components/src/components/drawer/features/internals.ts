import type { LocalizeController } from '../../../controllers/localize-controller.js';
import type {
  WarDrawerOutcome,
  WarDrawerReason,
  WarDrawerState,
} from '../war-drawer.js';

/**
 * Members of WarDrawer shared with its feature modules.
 * Features cast the host: `host as unknown as DrawerInternals`.
 */
export interface DrawerInternals {
  readonly i18n: LocalizeController;
  readonly vertical: boolean;
  readonly growth: number;
  readonly snaps: string[];
  target: boolean;
  phase: WarDrawerState;
  announcement: string;
  edgeStart: { x: number; y: number } | null;
  peeking: boolean;
  moved: { element: HTMLElement; style: string } | null;
  resized: string;
  drag: { pointer: number; start: number; size: number } | null;
  keyLoaded: string;
  published: string;
  backEntry: boolean;
  skipBack: boolean;
  settleTimer: number;
  panelElement(): HTMLElement | null;
  pixels(): number;
  room(): number;
  snapPixels(): number[];
  request(
    next: boolean,
    reason: WarDrawerReason,
    source: 'method' | 'prop' | 'user',
    result?: unknown,
  ): Promise<WarDrawerOutcome>;
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  requestUpdate(): void;
}
