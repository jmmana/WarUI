import type { WarCopyClock } from './copy-reliability.js';

/** Private getters of WarCopyButton. */
export interface CopyButtonHostGetters {
  readonly activeClock: WarCopyClock;
  readonly isMacPlatform: boolean;
  readonly shortcutAriaLabel: string | undefined;
  readonly blocked: boolean;
  readonly charLimit: number;
  readonly byteLimit: number;
  readonly reasonText: string;
  readonly side: "top" | "bottom" | "start" | "end";
  readonly stateMessage: string;
}
