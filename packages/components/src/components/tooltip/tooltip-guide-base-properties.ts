import type { PropertyDeclarations } from 'lit';
import { TooltipGuideRenderBase } from './tooltip-guide-base-render.js';

/** Declares the properties of the tooltip guide. */
export abstract class TooltipGuidePropertiesBase extends TooltipGuideRenderBase {
  static override properties: PropertyDeclarations = {
    target: {},
    content: { type: String },
    guideTitle: { type: String, attribute: 'guide-title' },
    beacon: { type: Boolean },
    once: { type: Boolean },
    persistKey: { type: String, attribute: 'persist-key' },
    storage: { attribute: false },
    sequence: { attribute: false },
    spotlight: { type: Boolean },
    when: { attribute: false },
    cap: { attribute: false },
    priority: { type: Number },
    helpMode: { type: Boolean, attribute: 'help-mode' },
    helpGroup: { type: String, attribute: 'help-group' },
    learnMore: { type: String, attribute: 'learn-more' },
    feedback: { type: Boolean },
    waitForTarget: { type: Boolean, attribute: 'wait-for-target' },
    step: { type: Number },
    steps: { attribute: false },
    nudge: { type: Boolean },
  };


  /** Same-document selector or element. */
  declare target: string | HTMLElement | null;

  /** Plain-text guidance. */
  declare content: string;

  /** Optional text heading for the guide dialog. */
  declare guideTitle: string;

  /** Hotspot visibility and optional label or pulse. */
  declare beacon: boolean | { label?: string; pulse?: boolean };

  /** Suppress redisplay after the first appearance. */
  declare once: boolean;

  /** Shared key for seen state; storage is used only when explicitly supplied. */
  declare persistKey: string;

  /** Optional local storage adapter. */
  declare storage: Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> | null;

  /** Ordered hints with Next and Skip. */
  declare sequence: readonly {
    text: string;
    target?: string | HTMLElement;
    id?: string;
  }[];

  /** Dim around the target; click-through controls pointer access outside it. */
  declare spotlight: boolean | { padding?: number; clickThrough?: boolean };

  /** Named event count, idle time, repeat limit and cooldown. Times are milliseconds. */
  declare when: {
    event?: string;
    count?: number;
    idle?: number;
    limit?: number;
    cooldown?: number;
  } | null;

  /** Shared session and UTC-day caps. */
  declare cap: { group?: string; session?: number; daily?: number } | null;

  /** Higher priorities receive allowance first among queued guides. */
  declare priority: number;

  /** Enable the shared help mode for this group. */
  declare helpMode: boolean;

  /** Name of a help group in the current document. */
  declare helpGroup: string;

  /** HTTP(S) URL for more documentation, or a label and URL. */
  declare learnMore: string | { url: string; label?: string };

  /** Show helpful and not helpful controls. */
  declare feedback: boolean;

  /** Remain pending while the requested target is missing or hidden. */
  declare waitForTarget: boolean;

  /** Zero-based index of the current step. */
  declare step: number;

  /** Tour steps with previous, next and skip controls. */
  declare steps: readonly {
    text: string;
    target?: string | HTMLElement;
    id?: string;
  }[];

  /** Show a passive reminder. Use limit to restrict display. */
  declare nudge: boolean | { limit?: number };

  constructor() {
    super();
    this.target = null;
    this.content = '';
    this.guideTitle = '';
    this.beacon = this.once = this.spotlight = false;
    this.persistKey = '';
    this.storage = null;
    this.sequence = [];
    this.when = this.cap = null;
    this.priority = 0;
    this.helpMode = false;
    this.helpGroup = '';
    this.learnMore = '';
    this.feedback = this.waitForTarget = false;
    this.step = 0;
    this.steps = [];
    this.nudge = false;
  }
}
