import type { PropertyDeclarations } from 'lit';

import { WarKitElement } from '../../base/war-kit-element.js';

import { type WarTourTask, type WarTourAnnouncement, type WarTourDiscovery, type WarTourPath, type WarTourTrigger, type WarTourTemplate } from './tour-types.js';

/** Start guards, triggers, launcher, checklist, discovery, paths, feedback and header properties of the tour. */
export abstract class WarTourBaseGuardProperties extends WarKitElement {
  static override properties: typeof WarKitElement.properties & PropertyDeclarations = {
    ...WarKitElement.properties,
    startGuards: { type: Array, attribute: 'start-guards' },
    triggers: { type: Array },
    launcher: { type: Boolean },
    page: {},
    preview: { type: Boolean },
    checklist: { type: Array },
    celebrate: { type: Boolean },
    announcements: { type: Array },
    discovery: { type: Object },
    remind: { type: Boolean },
    paths: { type: Array },
    sandbox: { type: Object },
    feedback: {},
    pattern: {},
    form: {},
    logo: {},
    logoAlt: { attribute: 'logo-alt' },
    hideHeader: { type: Boolean, attribute: 'hide-header' },
    hideClose: { type: Boolean, attribute: 'hide-close' },
    stepTemplate: { attribute: false },
  };

  declare startGuards: readonly ('modal' | 'typing' | 'dirty')[] | null;
  declare triggers: readonly WarTourTrigger[] | null;
  declare launcher: boolean;
  declare page: string;
  declare preview: boolean;
  declare checklist: readonly WarTourTask[] | null;
  declare celebrate: boolean;
  declare announcements: readonly WarTourAnnouncement[] | null;
  declare discovery: WarTourDiscovery | null;
  declare remind: boolean;
  declare paths: readonly WarTourPath[] | null;
  declare sandbox: Record<string, unknown> | null;
  declare feedback: string;
  declare pattern: '' | 'form';
  declare form: string;
  declare logo: string;
  declare logoAlt: string;
  declare hideHeader: boolean;
  declare hideClose: boolean;
  declare stepTemplate: WarTourTemplate | null;

  constructor() {
    super();
    this.startGuards = null;
    this.triggers = null;
    this.launcher = false;
    this.page = '';
    this.preview = false;
    this.checklist = null;
    this.celebrate = false;
    this.announcements = null;
    this.discovery = null;
    this.remind = false;
    this.paths = null;
    this.sandbox = null;
    this.feedback = '';
    this.pattern = '';
    this.form = '';
    this.logo = '';
    this.logoAlt = '';
    this.hideHeader = false;
    this.hideClose = false;
    this.stepTemplate = null;
  }
}
