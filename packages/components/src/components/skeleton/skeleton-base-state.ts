import { WarElement } from '../../base/war-element.js';
import { getSkeletonHost } from './skeleton-host.js';

/** Private state shared by every part of the skeleton. */
export abstract class SkeletonBaseState extends WarElement {
  private unwatchLocale: (() => void) | undefined;

  private unwatchConfig: (() => void) | undefined;

  private unwatchRegistry: (() => void) | undefined;

  private readonly handleLocaleChange = (): void => {
    const host = getSkeletonHost(this);
    host.localeStamp += 1;
  };

  private announceTimer: ReturnType<typeof setTimeout> | undefined;


  private delayTimer: ReturnType<typeof setTimeout> | undefined;

  private holdTimer: ReturnType<typeof setTimeout> | undefined;

  private fadeTimer: ReturnType<typeof setTimeout> | undefined;

  private shownAt = 0;

  private fromGroup = false;

  private joinedGroup: string | undefined;

  private ready = false;

  private densityWritten = false;


  private themeObserver: MutationObserver | undefined;

  private schemeQuery: MediaQueryList | undefined;

  private readonly onSchemeChange = (): void => getSkeletonHost(this).syncVisuals();

  private tintApplied: string[] = [];
}
