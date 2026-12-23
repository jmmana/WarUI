import { type WarEmptyStateType } from './empty-state-types.js';
import { images, icons } from './empty-state-constants.js';
import { type WarTone, type WarAppearance, type WarSize, type WarShape } from '../../base/variants.js';
import { type PropertyDeclarations } from 'lit';
import { EmptyStateBaseRender } from './empty-state-base-render.js';

/** Content properties of the empty state. */
export class EmptyStateContentProperties extends EmptyStateBaseRender {
  static override properties: PropertyDeclarations = {
    title: { type: String },
    description: { type: String },
    type: { type: String },
    illustration: { type: String },
    icon: { type: String },
    tone: { type: String, reflect: true },
    appearance: { type: String, reflect: true },
    size: { type: String, reflect: true },
    shape: { type: String, reflect: true },
    query: { type: String },
    details: { type: String },
    helpUrl: { type: String, attribute: 'help-url' },
    date: { type: String },
    online: { attribute: false },
    loading: { type: Boolean },
    variant: { type: String, reflect: true },
    for: { type: String, reflect: true },
    layout: { type: String, reflect: true },
    align: { type: String, reflect: true },
    maxWidth: { type: Number, attribute: 'max-width' },
    sticky: { type: Boolean, reflect: true },
    stickyOffset: { type: Number, attribute: 'sticky-offset' },
    responsive: { type: Boolean, reflect: true },
    delay: { type: Number },
    transition: { type: Boolean, reflect: true },
    filled: { type: Boolean },
    showSkeleton: { state: true },
    canCreate: { attribute: false },
    createReason: { type: String, attribute: 'create-reason' },
    connectionOnline: { state: true },
  };

  /** Overrides the preset heading. */
  declare title: string;

  /** Overrides the preset supporting message. */
  declare description: string;

  /** Content preset. Empty or unknown values show custom copy. */
  declare type: WarEmptyStateType | '';

  /** Decorative built-in illustration. */
  declare illustration: keyof typeof images | '';

  /** Decorative compact icon. Takes precedence over the built-in illustration. */
  declare icon: keyof typeof icons | '';

  /** Semantic colour role. */
  declare tone: WarTone | undefined;

  /** Surface treatment. */
  declare appearance: WarAppearance | undefined;

  /** Illustration scale. */
  declare size: WarSize | undefined;

  /** Surface corner treatment. */
  declare shape: WarShape | undefined;

  /** Query displayed as literal text when there are no results. */
  declare query: string;

  /** Expandable error details. */
  declare details: string;

  /** Optional HTTP(S) or relative link for error help. */
  declare helpUrl: string;

  /** ISO date for the coming-soon preset. */
  declare date: string;

  /** Connection override. When undefined, uses the browser connection state. */
  declare online: boolean | undefined;

  /** Replaces the preset with a loading message and suppresses actions. */
  declare loading: boolean;

  declare protected connectionOnline: boolean;

  /** Page or inline spacing. */
  declare variant: 'page' | 'inline' | undefined;

  /** Table layout or the ID of a host that supplies binding events. */
  declare for: string | undefined;

  /** Image placement relative to the copy. */
  declare layout: 'vertical' | 'horizontal' | undefined;

  /** Logical alignment of the content. */
  declare align: 'start' | 'center' | 'end' | undefined;

  /** Maximum readable width in characters. */
  declare maxWidth: number | undefined;

  /** Keep the message visible within its scroll container. */
  declare sticky: boolean;

  /** Sticky inset in pixels from block start. */
  declare stickyOffset: number | undefined;

  /** Adjust illustration and actions in narrow containers. */
  declare responsive: boolean;

  /** Milliseconds before the loading skeleton appears. */
  declare delay: number;

  /** Enable state transitions when motion is allowed. */
  declare transition: boolean;

  /** Show populated content from the default slot. */
  declare filled: boolean;

  declare protected showSkeleton: boolean;

  /** Set false to hide or disable the create action. */
  declare canCreate: boolean | undefined;

  /** Explanation shown when creation is restricted. */
  declare createReason: string;

  constructor() {
    super();
    this.title = '';
    this.description = '';
    this.type = '';
    this.illustration = '';
    this.icon = '';
    this.query = '';
    this.details = '';
    this.helpUrl = '';
    this.date = '';
    this.loading = false;
    this.connectionOnline = true;
    this.sticky = false;
    this.responsive = false;
    this.delay = 0;
    this.transition = false;
    this.filled = false;
    this.showSkeleton = false;
    this.createReason = '';
  }
}
