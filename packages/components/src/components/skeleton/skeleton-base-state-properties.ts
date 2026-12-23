import { TRUE_BY_DEFAULT, BOOLEAN_TEXT } from './skeleton-converters.js';
import type { PropertyDeclarations } from 'lit';
import { SkeletonBaseRender } from './skeleton-base-render.js';

/** Announcement, label, locale and internal state properties of the skeleton. */
export abstract class SkeletonBaseStateProperties extends SkeletonBaseRender {
  static override properties: PropertyDeclarations = {
    respectReducedMotion: {
      converter: TRUE_BY_DEFAULT,
      attribute: 'respect-reduced-motion',
      reflect: true,
    },

    announceComplete: {
      converter: BOOLEAN_TEXT,
      attribute: 'announce-complete',
      reflect: true,
    },

    completeLabel: { attribute: 'complete-label', reflect: true },

    loadingLabel: { attribute: 'loading-label', reflect: true },

    locale: { reflect: true },

    i18n: { attribute: false },

    labelCount: { type: Number, attribute: 'label-count', reflect: true },

    localeStamp: { state: true },

    shown: { state: true },

    revealing: { state: true },

    announcement: { state: true },
  };


  declare respectReducedMotion: boolean;

  declare announceComplete: boolean;

  declare completeLabel: string | undefined;

  declare loadingLabel: string | undefined;

  declare locale: string | undefined;


  declare labelCount: number | undefined;

  declare private localeStamp: number;

  declare private shown: boolean;

  declare private revealing: boolean;

  declare private announcement: string;

  constructor() {
    super();
    this.respectReducedMotion = true;
    this.announceComplete = false;
    this.localeStamp = 0;
    this.shown = false;
    this.revealing = false;
    this.announcement = '';
  }

}
