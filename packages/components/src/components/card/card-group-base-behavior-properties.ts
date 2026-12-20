import type { PropertyDeclarations } from 'lit';
import { WarElement } from '../../base/war-element.js';

/** Declares the label, gap, selection, orientation, theme, expand, filter and sort properties of the card group. */
export class CardGroupBehaviorPropertiesBase extends WarElement {
  static override properties: PropertyDeclarations = {
    label: { reflect: true },
    gap: { reflect: true },
    selectionMode: { attribute: 'selection-mode', reflect: true },
    orientation: { reflect: true },
    respectReducedMotion: {
        attribute: 'respect-reduced-motion',
        reflect: true,
        converter: {
          fromAttribute: (value: string | null) => value !== 'false',
          toAttribute: (value: unknown) => (value ? null : 'false'),
        },
      },
    theme: { reflect: true },
    density: { reflect: true },
    unstyled: { type: Boolean, reflect: true },
    exclusiveExpand: {
        type: Boolean,
        attribute: 'exclusive-expand',
        reflect: true,
      },
    expandedId: { attribute: 'expanded-id', reflect: true },
    controlled: { type: Boolean, reflect: true },
    focusExpanded: { type: Boolean, attribute: 'focus-expanded' },
    filter: {},
    predicate: { attribute: false },
    filterMode: { attribute: 'filter-mode', reflect: true },
    announceResults: { type: Boolean, attribute: 'announce-results' },
    sortBy: { attribute: 'sort-by', reflect: true },
    comparator: { attribute: false },
    sortDirection: { attribute: 'sort-direction', reflect: true },
    animateSort: { type: Boolean, attribute: 'animate-sort' },
    stagger: { reflect: true },
    staggerDelay: { type: Number, attribute: 'stagger-delay' },
  };

  declare label: string;

  declare gap: string;

  declare selectionMode: 'none' | 'single' | 'multiple';

  declare orientation: 'both' | 'horizontal' | 'vertical';

  /** Honours `prefers-reduced-motion` for sort and stagger animations (default true); `false` forces full motion. */
  declare respectReducedMotion: boolean;

  declare theme: 'auto' | 'light' | 'dark' | 'high-contrast';

  declare density: 'compact' | 'comfortable' | 'spacious' | undefined;

  declare unstyled: boolean;

  protected unwatchTheme: (() => void) | undefined;

  protected themeApplied = false;

  protected densityApplied = false;

  declare exclusiveExpand: boolean;

  declare expandedId: string;

  declare controlled: boolean;

  declare focusExpanded: boolean;

  declare filter: string;

  declare predicate: ((card: HTMLElement) => boolean) | undefined;

  declare filterMode: 'hide' | 'dim';

  declare announceResults: boolean;

  declare sortBy: string;

  declare comparator: ((a: HTMLElement, b: HTMLElement) => number) | undefined;

  declare sortDirection: 'asc' | 'desc';

  declare animateSort: boolean;

  declare stagger: 'none' | 'enter' | 'exit' | 'both' | '';

  declare staggerDelay: number;

  constructor() {
    super();
    this.label = '';
    this.gap = 'md';
    this.selectionMode = 'none';
    this.orientation = 'vertical';
    this.respectReducedMotion = true;
    this.theme = 'auto';
    this.density = undefined;
    this.unstyled = false;
    this.exclusiveExpand = false;
    this.expandedId = '';
    this.controlled = false;
    this.focusExpanded = false;
    this.filter = '';
    this.predicate = undefined;
    this.filterMode = 'hide';
    this.announceResults = false;
    this.sortBy = '';
    this.comparator = undefined;
    this.sortDirection = 'asc';
    this.animateSort = false;
    this.stagger = 'none';
    this.staggerDelay = 60;
  }
}
