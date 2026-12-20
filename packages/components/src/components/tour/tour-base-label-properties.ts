import type { PropertyDeclarations } from 'lit';

import { WarKitElement } from '../../base/war-kit-element.js';
import { defaultTrueConverter } from '../../base/converters.js';
import { type WarTourRule } from './tour-model.js';

import { WarTourBaseGuardProperties } from './tour-base-guard-properties.js';

/** Labels, progress, auto advance, auto start, schedule and view cap properties of the tour. */
export abstract class WarTourBaseLabelProperties extends WarTourBaseGuardProperties {
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    prevLabel: { attribute: 'prev-label' },
    finishLabel: { attribute: 'finish-label' },
    skippable: { converter: defaultTrueConverter },
    confirmClose: { type: Boolean, attribute: 'confirm-close' },
    progress: {},
    maxDots: { type: Number, attribute: 'max-dots' },
    jumpable: {},
    showNumber: { type: Boolean, attribute: 'show-number' },
    autoAdvance: { type: Boolean, attribute: 'auto-advance' },
    delay: { type: Number },
    pausable: { type: Boolean },
    dontShowAgain: { type: Boolean, attribute: 'dont-show-again' },
    version: {},
    autoStart: { type: Boolean, attribute: 'auto-start' },
    urlParam: { attribute: 'url-param' },
    route: {},
    audience: { type: Object },
    schedule: { type: Object },
    maxViews: { type: Number, attribute: 'max-views' },
    cap: { type: Number },
  };

  declare prevLabel: string;
  declare finishLabel: string;
  declare skippable: boolean;
  declare confirmClose: boolean;
  declare progress: 'count' | 'dots' | 'bar' | 'none';
  declare maxDots: number;
  declare jumpable: 'none' | 'visited' | 'all';
  declare showNumber: boolean;
  declare autoAdvance: boolean;
  declare delay: number;
  declare pausable: boolean;
  declare dontShowAgain: boolean;
  declare version: string;
  declare autoStart: boolean;
  declare urlParam: string;
  declare route: string;
  declare audience: WarTourRule | null;
  declare schedule: { from?: string; until?: string } | null;
  declare maxViews: number;
  declare cap: number;

  constructor() {
    super();
    this.prevLabel = '';
    this.finishLabel = '';
    this.skippable = true;
    this.confirmClose = false;
    this.progress = 'count';
    this.maxDots = 12;
    this.jumpable = 'visited';
    this.showNumber = false;
    this.autoAdvance = false;
    this.delay = 5000;
    this.pausable = false;
    this.dontShowAgain = false;
    this.version = '1';
    this.autoStart = false;
    this.urlParam = 'tour';
    this.route = '';
    this.audience = null;
    this.schedule = null;
    this.maxViews = 0;
    this.cap = 0;
  }
}
