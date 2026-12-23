import type { WarAnchorIndicator, WarAnchorHistoryMode, WarAnchorRouterMode, WarAnchorDuplicatePolicy } from './anchor-types.js';
import type { PropertyDeclarations } from 'lit';
import { AnchorBaseScrollProperties } from './anchor-base-scroll-properties.js';

/** Reading, history and routing properties of the anchor. */
export abstract class AnchorBaseNavigationProperties extends AnchorBaseScrollProperties {
  static override properties: PropertyDeclarations = {
    multiple: { type: Boolean },

    indicator: { reflect: true },

    sectionProgress: { type: Boolean, attribute: 'section-progress' },

    progress: { type: Boolean },

    trackRead: { type: Boolean, attribute: 'track-read' },

    persistKey: { attribute: 'persist-key' },

    collapsible: { type: Boolean },

    updateHash: { type: Boolean, attribute: 'update-hash' },

    historyMode: { attribute: 'history-mode' },

    routerMode: { attribute: 'router-mode' },

    duplicatePolicy: { attribute: 'duplicate-policy' },

    copyLink: { type: Boolean, attribute: 'copy-link' },
  };

  declare multiple: boolean;

  declare indicator: WarAnchorIndicator;

  declare sectionProgress: boolean;

  declare progress: boolean;

  declare trackRead: boolean;

  declare persistKey: string;

  declare collapsible: boolean;

  declare updateHash: boolean;

  declare historyMode: WarAnchorHistoryMode;

  /** `none` leaves the URL and scrolling of links to your router. */
  declare routerMode: WarAnchorRouterMode;

  declare duplicatePolicy: WarAnchorDuplicatePolicy;

  declare copyLink: boolean;

  /** Sets the default values of the navigation properties. @exception default-path */
  constructor() {
    super();
    Object.assign(this, {
      multiple: false,
      indicator: 'bar',
      sectionProgress: false,
      progress: false,
      trackRead: false,
      persistKey: '',
      collapsible: false,
      updateHash: false,
      historyMode: 'replace',
      routerMode: 'hash',
      duplicatePolicy: 'first',
      copyLink: false,
    });
  }

}
