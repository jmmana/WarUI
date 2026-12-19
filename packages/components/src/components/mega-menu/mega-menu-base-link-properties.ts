import type { PropertyDeclarations } from 'lit';

import { WarKitElement } from '../../base/war-kit-element.js';

import { WarMegaMenuBaseKeyboardProperties } from './mega-menu-base-keyboard-properties.js';

/** Current link matching, role filtering, ordering and usage tracking properties of the mega menu. */
export abstract class WarMegaMenuBaseLinkProperties extends WarMegaMenuBaseKeyboardProperties {
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    currentHref: { attribute: 'current-href' },
    matchMode: { attribute: 'match-mode' },
    userRoles: { attribute: false },
    orderBy: { attribute: 'order-by' },
    trackUsage: { type: Boolean, attribute: 'track-usage' },
    showRecent: { type: Boolean, attribute: 'show-recent' },
    showTrail: { type: Boolean, attribute: 'show-trail' },
  };

  declare currentHref: string;
  declare matchMode: 'exact' | 'prefix';
  declare userRoles: string[];
  declare orderBy: 'source' | 'frequent';
  declare trackUsage: boolean;
  declare showRecent: boolean;
  declare showTrail: boolean;

  constructor() {
    super();
    this.currentHref = '';
    this.matchMode = 'exact';
    this.userRoles = [];
    this.orderBy = 'source';
    this.trackUsage = false;
    this.showRecent = false;
    this.showTrail = false;
  }
}
