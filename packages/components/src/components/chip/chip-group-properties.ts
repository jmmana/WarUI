import type { PropertyDeclarations } from 'lit';

import { WarElement } from '../../base/war-element.js';

import {
  type WarChipGroupSelectionMode,
  type WarChipRecent,
  type WarChipStorage,
} from './chip-group-model.js';

/** Declares the attributes, properties and defaults of the chip group. */
export abstract class WarChipGroupProperties extends WarElement {
  static override properties: PropertyDeclarations = {
    label: { reflect: true },
    labelHidden: { type: Boolean, attribute: 'label-hidden', reflect: true },
    selectionMode: { attribute: 'selection-mode', reflect: true },
    value: {
      converter: {
        fromAttribute: (text: string | null): string[] =>
          text ? text.split(',').filter(Boolean) : [],
      },
    },
    required: { type: Boolean, reflect: true },
    maxSelected: { type: Number, attribute: 'max-selected', reflect: true },
    disabled: { type: Boolean, reflect: true },
    readonly: { type: Boolean, reflect: true },
    scrollable: { type: Boolean, reflect: true },
    maxVisible: { type: Number, attribute: 'max-visible', reflect: true },
    expanded: { type: Boolean, reflect: true },
    moreLabel: { attribute: 'more-label' },
    lessLabel: { attribute: 'less-label' },
    loading: { type: Boolean, reflect: true },
    loadingCount: { type: Number, attribute: 'loading-count', reflect: true },
    loadingLabel: { attribute: 'loading-label' },
    scrollStartLabel: { attribute: 'scroll-start-label' },
    scrollEndLabel: { attribute: 'scroll-end-label' },
    name: { reflect: true },
    items: { attribute: false },
    itemLabel: { attribute: 'item-label' },
    itemValue: { attribute: 'item-value' },
    itemVariant: { attribute: 'item-variant' },
    unique: { type: Boolean, reflect: true },
    filters: { type: Boolean, reflect: true },
    clearLabel: { attribute: 'clear-label' },
    activeLabel: { attribute: 'active-label' },
    disableEmpty: { type: Boolean, attribute: 'disable-empty', reflect: true },
    roving: { type: Boolean, reflect: true },
    rovingWrap: { type: Boolean, attribute: 'roving-wrap', reflect: true },
    persistKey: { attribute: 'persist-key' },
    storage: { attribute: false },
    recent: { attribute: false },
    maxRecent: { type: Number, attribute: 'max-recent', reflect: true },
    chipCount: { state: true },
    canScrollStart: { state: true },
    canScrollEnd: { state: true },
  };

  declare label: string;
  declare labelHidden: boolean;
  declare selectionMode: WarChipGroupSelectionMode;
  declare value: string[];
  declare required: boolean;
  declare maxSelected: number;
  declare disabled: boolean;
  declare readonly: boolean;
  declare scrollable: boolean;
  declare maxVisible: number;
  declare expanded: boolean;
  declare moreLabel: string;
  declare lessLabel: string;
  declare loading: boolean;
  declare loadingCount: number;
  declare loadingLabel: string;
  declare scrollStartLabel: string;
  declare scrollEndLabel: string;
  declare name: string;
  declare items: unknown[];
  declare itemLabel: string;
  declare itemValue: string;
  declare itemVariant: string;
  declare unique: boolean;
  declare filters: boolean;
  declare clearLabel: string;
  declare activeLabel: string;
  declare disableEmpty: boolean;
  declare roving: boolean;
  declare rovingWrap: boolean;
  declare persistKey: string | undefined;
  declare storage: WarChipStorage | null | undefined;
  declare recent: WarChipRecent[];
  declare maxRecent: number;
  declare protected chipCount: number;
  declare protected canScrollStart: boolean;
  declare protected canScrollEnd: boolean;

  constructor() {
    super();
    this.label = '';
    this.labelHidden = false;
    this.selectionMode = 'none';
    this.value = [];
    this.required = false;
    this.maxSelected = 0;
    this.disabled = false;
    this.readonly = false;
    this.scrollable = false;
    this.maxVisible = 0;
    this.expanded = false;
    this.moreLabel = 'Show more';
    this.lessLabel = 'Show less';
    this.loading = false;
    this.loadingCount = 3;
    this.loadingLabel = 'Loading';
    this.scrollStartLabel = 'Scroll back';
    this.scrollEndLabel = 'Scroll forward';
    this.name = '';
    this.items = [];
    this.itemLabel = 'label';
    this.itemValue = 'value';
    this.itemVariant = 'default';
    this.unique = false;
    this.filters = false;
    this.clearLabel = 'Clear all';
    this.activeLabel = 'active';
    this.disableEmpty = false;
    this.roving = false;
    this.rovingWrap = false;
    this.recent = [];
    this.maxRecent = 5;
    this.chipCount = 0;
    this.canScrollStart = false;
    this.canScrollEnd = false;
  }
}
