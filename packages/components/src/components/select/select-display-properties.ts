import type { PropertyDeclarations } from 'lit';
import type { WarSelectAccessor } from './select-model.js';
import type { WarSelectOptionAction } from './select-display.js';
import { SelectActions } from './select-actions.js';


/** Avatar, layout, tag and group display properties with their defaults. */
export abstract class SelectDisplayProperties extends SelectActions {
  static override properties: PropertyDeclarations = {
    optionAvatar: { attribute: 'option-avatar' },
    avatarFallback: { attribute: 'avatar-fallback' },
    avatarShape: { attribute: 'avatar-shape', reflect: true },
    optionLayout: { attribute: 'option-layout', reflect: true },
    optionText: { attribute: 'option-text' },
    optionActions: { attribute: false },
    renderPlaceholder: { attribute: false },
    renderLoading: { attribute: false },
    renderError: { attribute: false },
    skeletonRows: { type: Number, attribute: 'skeleton-rows' },
    renderOverflow: { attribute: false },
    responsiveTags: {
      type: Boolean,
      attribute: 'responsive-tags',
      reflect: true,
    },
    lockDisabledTags: { type: Boolean, attribute: 'lock-disabled-tags' },
    tagTone: { attribute: 'tag-tone' },
    tagSize: { attribute: 'tag-size', reflect: true },
    tagShape: { attribute: 'tag-shape', reflect: true },
    tagVariant: { attribute: 'tag-variant', reflect: true },
    tagAnimation: { attribute: 'tag-animation', reflect: true },
    collapsibleGroups: { type: Boolean, attribute: 'collapsible-groups' },
    collapsedGroups: { attribute: false },
    defaultCollapsedGroups: { attribute: false },
    expandGroupOfSelected: {
      type: Boolean,
      attribute: 'expand-group-of-selected',
    },
    groupCountMode: { attribute: 'group-count' },
    indeterminateBehavior: { attribute: 'indeterminate-behavior' },
    groupClass: { attribute: 'group-class' },
    closedGroups: { state: true },
    fitted: { state: true },
  };


  /** Image URL of an option; initials stand in when it is missing. */
  declare optionAvatar: WarSelectAccessor | undefined;

  declare avatarFallback: 'initials' | 'none';

  declare avatarShape: 'circle' | 'rounded' | 'square';

  declare optionLayout: 'stacked' | 'inline';

  /** Spoken and typed-ahead text of an option, when it differs from the label. */
  declare optionText: WarSelectAccessor | undefined;

  declare optionActions: readonly WarSelectOptionAction[];

  declare renderPlaceholder: (() => unknown) | undefined;

  declare renderLoading: (() => unknown) | undefined;

  declare renderError: ((retry: () => void) => unknown) | undefined;

  /** Placeholder rows shown while loading. */
  declare skeletonRows: number;

  declare renderOverflow:
    ((count: number, options: unknown[]) => unknown) | undefined;

  /** Shows only the chips that fit on one line. */
  declare responsiveTags: boolean;

  declare lockDisabledTags: boolean;

  /** `primary`, `success`, `warning` or `danger` dot on a chip. */
  declare tagTone: WarSelectAccessor | undefined;

  declare tagSize: 'sm' | 'md' | 'lg';

  declare tagShape: 'rounded' | 'pill' | 'square';

  declare tagVariant: 'subtle' | 'outlined' | 'filled';

  declare tagAnimation: 'none' | 'fade' | 'scale';

  declare collapsibleGroups: boolean;

  /** Controlled list of closed groups; the app updates it on `war-group-toggle`. */
  declare collapsedGroups: readonly string[] | undefined;

  declare defaultCollapsedGroups: readonly string[];

  declare expandGroupOfSelected: boolean;

  declare groupCountMode: 'none' | 'total' | 'selected' | 'selected-total';

  /** What clicking a half-selected group does. */
  declare indeterminateBehavior: 'select' | 'clear';

  declare groupClass: string;

  declare protected closedGroups: ReadonlySet<string> | undefined;

  declare protected fitted: number;

  /** Sets the display properties to their defaults. */
  constructor() {
    super();
    Object.assign(this, {
        avatarFallback: 'initials',
        avatarShape: 'circle',
        optionLayout: 'stacked',
        optionActions: [],
        skeletonRows: 0,
        responsiveTags: false,
        lockDisabledTags: false,
        tagSize: 'md',
        tagShape: 'rounded',
        tagVariant: 'subtle',
        tagAnimation: 'none',
        collapsibleGroups: false,
        defaultCollapsedGroups: [],
        expandGroupOfSelected: false,
        groupCountMode: 'none',
        indeterminateBehavior: 'select',
        groupClass: '',
        closedGroups: undefined,
        fitted: 0,
      });
  }
}
