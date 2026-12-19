import { WarKitElement } from '../../base/war-kit-element.js';
import type { WarMasonryPeer } from './masonry-types.js';
import type { WarMasonryWorkerLike } from './masonry-model.js';
import { MasonryBaseRender } from './masonry-base-render.js';

/** Performance, scrolling, view transition, language and worker properties of the masonry. */
export abstract class MasonryBaseBehaviorProperties extends MasonryBaseRender {
  static override properties = {
    ...MasonryBaseRender.properties,
    performanceBudget: { type: Number, attribute: 'performance-budget' },

    scrollAnimation: { attribute: 'scroll-animation', reflect: true },

    animationGroup: { attribute: 'animation-group' },

    syncWith: { attribute: false },

    viewTransition: { type: Boolean, attribute: 'view-transition' },

    viewTransitionName: { attribute: 'view-transition-name' },

    sharedElement: { type: Boolean, attribute: 'shared-element' },

    followPointer: { type: Boolean, attribute: 'follow-pointer' },

    dragElasticity: { type: Number, attribute: 'drag-elasticity' },

    skipLink: { type: Boolean, attribute: 'skip-link' },

    skipLinkLabel: { attribute: 'skip-link-label' },

    tokenMap: { attribute: false },

    reserveFormatSpace: { type: Boolean, attribute: 'reserve-format-space' },

    sampleValue: { attribute: 'sample-value' },

    logicalIcons: { type: Boolean, attribute: 'logical-icons', reflect: true },

    itemDir: { attribute: 'item-dir' },

    detectLanguage: { type: Boolean, attribute: 'detect-language' },

    itemLang: { attribute: 'item-lang' },

    deferDuringComposition: {
      type: Boolean,
      attribute: 'defer-during-composition',
    },

    culturalPacking: { type: Boolean, attribute: 'cultural-packing' },

    packPreference: { attribute: 'pack-preference' },

    scheduler: {},

    useWorker: { type: Boolean, attribute: 'use-worker' },

    packerWorker: { attribute: false },

    announceChanges: { type: Boolean, attribute: 'announce-changes' },
  };


  declare performanceBudget: number;

  declare scrollAnimation: 'none' | 'reveal' | 'rise';

  declare animationGroup: string;

  declare syncWith: WarMasonryPeer | null;

  declare viewTransition: boolean;

  declare viewTransitionName: string;

  declare sharedElement: boolean;

  declare followPointer: boolean;

  declare dragElasticity: number;

  declare skipLink: boolean;

  declare skipLinkLabel: string;

  declare tokenMap: Record<string, string> | null;

  declare reserveFormatSpace: boolean;

  declare sampleValue: string;

  declare logicalIcons: boolean;

  declare itemDir: 'inherit' | 'auto';

  declare detectLanguage: boolean;

  declare itemLang: string;

  declare deferDuringComposition: boolean;

  declare culturalPacking: boolean;

  declare packPreference: 'auto' | 'ltr' | 'rtl';

  declare scheduler: 'frame' | 'idle' | 'microtask';

  /** Packs in a Web Worker; the main thread only applies the positions. */
  declare useWorker: boolean;

  /** Worker to pack in; the built-in one is started when this is empty. */
  declare packerWorker: WarMasonryWorkerLike | null;

  declare announceChanges: boolean;

  constructor() {
    super();
    this.performanceBudget = 0;
    this.scrollAnimation = 'none';
    this.animationGroup = '';
    this.syncWith = null;
    this.viewTransition = false;
    this.viewTransitionName = 'masonry';
    this.sharedElement = false;
    this.followPointer = true;
    this.dragElasticity = 1;
    this.skipLink = false;
    this.skipLinkLabel = 'Skip masonry';
    this.tokenMap = null;
    this.reserveFormatSpace = false;
    this.sampleValue = '';
    this.logicalIcons = false;
    this.itemDir = 'inherit';
    this.detectLanguage = false;
    this.itemLang = 'lang';
    this.deferDuringComposition = false;
    this.culturalPacking = false;
    this.packPreference = 'auto';
    this.scheduler = 'frame';
    this.useWorker = false;
    this.packerWorker = null;
    this.announceChanges = false;
  }

}
